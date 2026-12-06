// One color per bet result, shared by the result reel and the controls that
// follow it (e.g. the Modify Bet Save button). Class strings are written out
// in full so Tailwind can find them.
const RESULT_STYLES = {
  pending: {
    text: 'text-amber-600',
    light: 'bg-amber-400',
    button: 'bg-amber-600 text-white hover:bg-amber-600/90',
  },
  win: {
    text: 'text-green-600',
    light: 'bg-green-400',
    button: 'bg-green-600 text-white hover:bg-green-600/90',
  },
  loss: {
    text: 'text-red-600',
    light: 'bg-red-500',
    button: 'bg-red-600 text-white hover:bg-red-600/90',
  },
  push: {
    text: 'text-slate-500',
    light: 'bg-slate-300',
    button: 'bg-slate-500 text-white hover:bg-slate-500/90',
  },
}

export const RESULTS = Object.keys(RESULT_STYLES)

const resultStyle = (result) => RESULT_STYLES[result] || RESULT_STYLES.push

export default resultStyle
