/** Winter look (snow on the logo): switches itself on and off every year by the visitor's date */
const WINTER_START = { month: 12, day: 1 }
const WINTER_END = { month: 2, day: 29 }

export function isWinter(date = new Date()): boolean {
  const day = (date.getMonth() + 1) * 100 + date.getDate()
  return day >= WINTER_START.month * 100 + WINTER_START.day || day <= WINTER_END.month * 100 + WINTER_END.day
}

/** Same, but `?winter=1` / `?winter=0` in the address lets you preview it at any time of the year */
export function winterNow(): boolean {
  const q = new URLSearchParams(window.location.search).get('winter')
  return q === '1' || (q !== '0' && isWinter())
}
