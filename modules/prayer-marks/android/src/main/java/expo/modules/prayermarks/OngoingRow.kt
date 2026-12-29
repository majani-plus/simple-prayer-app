package expo.modules.prayermarks

import android.app.NotificationManager
import android.content.Context
import android.os.Parcel
import android.util.Log
import expo.modules.notifications.notifications.model.NotificationRequest
import org.json.JSONObject

/**
 * Moves the always-on notification to the next prayer when a prayer is marked **somewhere else**
 * with the app closed: the adhan's own button, or a widget's seal (D226).
 *
 * A press on the always-on notification itself already swaps it in place (D95). A mark made beside
 * it did not, so it kept saying "It's time to pray Dhuhr" until the app was next opened. The words
 * it needs are already on the device: the app bakes the "next prayer" content into the notification
 * when it posts it, and `expo-notifications` keeps the whole request in the posted row's extras.
 */
object OngoingRow {
  private const val LOG_TAG = "PrayerMarks"

  /** Mirrors `ONGOING_NOTIFICATION_ID` in `services/notifications`. */
  private const val IDENTIFIER = "ongoing"

  /** Mirrors `ExpoNotificationBuilder.EXTRAS_MARSHALLED_NOTIFICATION_REQUEST_KEY`. */
  private const val EXTRA_REQUEST = "expo.notification_request"

  /**
   * Shows the next prayer, if the always-on notification is up and still about this one.
   *
   * Never throws, and does nothing when the row is absent, already moved on, or about another
   * prayer (someone marking an earlier one late).
   */
  fun advance(context: Context, day: String, prayer: String) {
    try {
      val payload = payloadOnScreen(context) ?: return
      if (!payload.optBoolean(PendingMarks.FIELD_ONGOING)) return
      if (payload.optString(PendingMarks.FIELD_DAY) != day) return
      if (payload.optString(PendingMarks.FIELD_PRAYER) != prayer) return
      MarkConfirmation.swapOngoing(
        context,
        IDENTIFIER,
        payload.optString(PendingMarks.FIELD_AFTER_TITLE).takeIf { it.isNotEmpty() },
        payload.optString(PendingMarks.FIELD_AFTER_BODY).takeIf { it.isNotEmpty() },
        payload.optString(PendingMarks.FIELD_CHANNEL_ID).takeIf { it.isNotEmpty() }
      )
    } catch (e: Exception) {
      // The mark itself is safe in the queue; the next open redraws this row.
      Log.w(LOG_TAG, "Could not move the ongoing notification on", e)
    }
  }

  /** The `data` the app posted the row with, or `null` when it is not up or was swapped already. */
  private fun payloadOnScreen(context: Context): JSONObject? {
    val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    val row = manager.activeNotifications.firstOrNull { it.tag == IDENTIFIER } ?: return null
    val bytes = row.notification.extras.getByteArray(EXTRA_REQUEST) ?: return null
    val parcel = Parcel.obtain()
    return try {
      parcel.unmarshall(bytes, 0, bytes.size)
      parcel.setDataPosition(0)
      NotificationRequest.CREATOR.createFromParcel(parcel).content.body
    } finally {
      parcel.recycle()
    }
  }
}
