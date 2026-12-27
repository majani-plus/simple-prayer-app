package expo.modules.prayerwidgets

import android.graphics.Typeface
import android.os.Build
import android.text.StaticLayout
import android.text.TextPaint

/**
 * What fits on a Now widget of a given size (D222).
 *
 * RemoteViews cannot be asked, and TextView's own autosizing cannot answer: on a `wrap_content`
 * line it keeps the size it first had, so names lost their last letter and stayed small after the
 * widget was widened. So the renderer adds the row up itself, in dp, before it draws.
 *
 * One rule: a line shrinks whole, down to [SMALLEST] of its size, and what still does not fit is
 * left out. Never a word or a time cut short. Type is measured in the system face, because that is
 * what the launcher draws, with a little to spare.
 */
internal object WidgetFit {
  const val SMALLEST = 0.75f

  /** The name's line: its scale, and whether the Arabic companion fits beside it. */
  class Names(val scale: Float, val companion: Boolean)

  /** The countdown's line: its scale, whether the caption fits, and how many buddies do. */
  class Hero(val scale: Float, val caption: Boolean, val buddies: Int)

  /** [name] and [companion] are widths at full size, [companion] null when there is none. */
  fun names(room: Float, name: Float, companion: Float?, gap: Float): Names {
    if (companion != null) {
      val both = (room - gap) / (name + companion)
      if (both >= SMALLEST) return Names(both.coerceAtMost(1f), true)
    }
    return Names((room / name).coerceIn(SMALLEST, 1f), false)
  }

  /**
   * The caption yields first, then buddies one by one; the countdown is never left out.
   * [nameRoom] is what the line above can spare for the badges.
   */
  fun hero(room: Float, nameRoom: Float, countdown: Float, caption: Float?, gap: Float, buddies: Int): Hero {
    if (badges(buddies) > nameRoom && buddies > 0) {
      return hero(room, nameRoom, countdown, caption, gap, buddies - 1)
    }
    if (caption != null) {
      val both = (room - badges(buddies) - gap) / (countdown + caption)
      if (both >= SMALLEST) return Hero(both.coerceAtMost(1f), true, buddies)
    }
    for (count in buddies downTo 0) {
      val alone = (room - badges(count)) / countdown
      if (alone >= SMALLEST) return Hero(alone.coerceAtMost(1f), false, count)
    }
    return Hero(SMALLEST, false, 0)
  }

  /** The width [count] buddy badges take on the strip, their margin included. */
  fun badges(count: Int): Float = if (count == 0) 0f else 10f + (22f + (count - 1) * 16f) * 24f / 22f

  fun width(text: String, size: Float, bold: Boolean = false): Float =
    paint(size, bold).measureText(text) / PRECISION * 1.05f

  /** The height of a row of texts standing on one baseline; Arabic letters need a taller line. */
  fun rowHeight(vararg texts: Pair<String, Float>): Float {
    var above = 0f
    var below = 0f
    for ((text, size) in texts) {
      val paint = paint(size, bold = false)
      val builder = StaticLayout.Builder.obtain(text, 0, text.length, paint, 100_000).setIncludePad(false)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) builder.setUseLineSpacingFromFallbacks(true)
      val line = builder.build()
      above = maxOf(above, -line.getLineAscent(0) / PRECISION)
      below = maxOf(below, line.getLineDescent(0) / PRECISION)
    }
    return above + below
  }

  /** Font metrics are whole pixels, so measure large and divide. */
  private const val PRECISION = 8f

  private fun paint(size: Float, bold: Boolean) = TextPaint().apply {
    textSize = size * PRECISION
    typeface = if (bold) Typeface.DEFAULT_BOLD else Typeface.DEFAULT
  }
}
