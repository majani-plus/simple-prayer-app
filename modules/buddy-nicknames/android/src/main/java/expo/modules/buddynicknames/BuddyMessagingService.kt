package expo.modules.buddynicknames

import android.content.Context
import android.content.Intent
import expo.modules.notifications.service.ExpoFirebaseMessagingService
import org.json.JSONObject

/**
 * Puts the buddy's nickname into a notification that was sent without one.
 *
 * ## Why this class is allowed to exist
 *
 * expo-notifications registers its own `ExpoFirebaseMessagingService` with
 * `<intent-filter android:priority="-1">` — deliberately below the default, so that an app can put
 * a service of its own in front. Firebase delivers to the single highest-priority match, so ours
 * (registered at the default priority in this module's manifest) receives every push, rewrites the
 * one kind it cares about, and hands the result to `super`.
 *
 * ## Why `handleIntent` and not `onMessageReceived` (D228)
 *
 * Expo sends a push that has a title as an FCM *notification message*. While the app is not on
 * screen, Firebase shows those itself, inside `handleIntent`, and `onMessageReceived` never runs.
 * While it is, Expo reads the title from the notification part and ignores the data. So the
 * rewrite has to happen before Firebase looks at the push at all, and on the notification part's
 * own keys. Those are Firebase's internal names: check them when firebase-messaging is upgraded.
 *
 * ## Why the rewrite happens here and not on the sender
 *
 * The sending phone writes the notification, in the receiver's language, because the relay holds no
 * copy and no translations. What it cannot write is the name: the nickname, icon and colour of a
 * buddy are chosen by the person looking at them and have never left their phone (D174). So the
 * sender sends both "Your buddy prayed Dhuhr" and "{} prayed Dhuhr", and the hole is filled here,
 * against a map the app mirrored into [NicknameStore]. The nickname is read on this device, used on
 * this device, and goes nowhere.
 *
 * ## Why every failure is silent
 *
 * The plain sentence the sender wrote is always present and always correct. Anything that goes
 * wrong here — no nickname for this pair, malformed payload, a Firebase internal that moved —
 * leaves the message exactly as it arrived. Slightly less warm, never wrong, and never a push
 * that fails to arrive.
 */
class BuddyMessagingService : ExpoFirebaseMessagingService() {
  override fun handleIntent(intent: Intent) {
    rewrite(this, intent)
    super.handleIntent(intent)
  }

  internal companion object {
    /** Where Expo puts the developer payload in an Android push. */
    private const val DATA_KEY = "body"

    /**
     * Every key a visible line or a channel can arrive under: the notification part's (Firebase's
     * current prefix, then its old one), then the plain one Expo reads from a data-only push.
     */
    private val TITLE_KEYS = listOf("gcm.n.title", "gcm.notification.title", "title")
    private val BODY_KEYS = listOf("gcm.n.body", "gcm.notification.body", "message")
    private val CHANNEL_KEYS =
      listOf("gcm.n.android_channel_id", "gcm.notification.android_channel_id", "channelId")

    /**
     * The two characters the sender left where a name belongs.
     *
     * They arrive already bidi-isolated: the sender writes the sentence with ordinary i18next
     * interpolation, so `src/i18n/formatter.ts` wraps the hole in the isolates every interpolated
     * value in this app gets, and the name dropped into it inherits them. That is what keeps a
     * Latin nickname inside an Arabic sentence from dragging the full stop to the wrong end — and
     * it is why nothing is added here: doing it twice would be wrong, and the relay allows exactly
     * those four characters through for exactly this reason.
     */
    private const val HOLE = "{}"

    /**
     * The relay names the first buddy channel, which was created LOW and cannot be raised; this
     * build's channel is the HIGH one (D196). Old app versions still have only the first, so the
     * relay keeps sending its name and each phone maps it to the channel it has.
     */
    private const val LEGACY_CHANNEL = "buddies"
    private const val CHANNEL = "buddies_v2"

    /** Rewrites the push in place. The two halves fail separately, and a failure changes nothing. */
    fun rewrite(context: Context, intent: Intent) {
      try {
        rechannel(intent)
      } catch (_: Exception) {
        // Shown on whatever channel Android falls back to.
      }
      try {
        name(context, intent)
      } catch (_: Exception) {
        // Shown as the sender wrote it.
      }
    }

    private fun rechannel(intent: Intent) {
      for (key in CHANNEL_KEYS) {
        if (intent.getStringExtra(key) == LEGACY_CHANNEL) intent.putExtra(key, CHANNEL)
      }
    }

    /**
     * Puts the nickname into a buddy mark.
     *
     * A buddy mark is one line — the title — so `titleNamed` is the template that matters;
     * `bodyNamed` is read too, for a sender on an older app version that still writes one.
     */
    private fun name(context: Context, intent: Intent) {
      val payload = intent.getStringExtra(DATA_KEY)?.let { JSONObject(it) } ?: return
      if (payload.optString("type") != "mark") return

      val pairId = payload.optString("pairId").ifBlank { null } ?: return
      val nickname = NicknameStore.nicknameFor(context, pairId) ?: return

      replace(intent, TITLE_KEYS, filled(payload.optString("titleNamed"), nickname))
      replace(intent, BODY_KEYS, filled(payload.optString("bodyNamed"), nickname))
    }

    /**
     * Only ever rewrites a line that was already going to be shown. A silent push has none, and
     * giving it one here would turn a data push into a visible one.
     */
    private fun replace(intent: Intent, keys: List<String>, line: String?) {
      if (line == null) return
      for (key in keys) {
        if (!intent.getStringExtra(key).isNullOrBlank()) intent.putExtra(key, line)
      }
    }

    /** The template with the name in the hole, or null when there is no template or no hole in it. */
    private fun filled(template: String?, nickname: String): String? {
      if (template.isNullOrBlank() || !template.contains(HOLE)) return null
      return template.replace(HOLE, nickname)
    }
  }
}
