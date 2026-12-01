import { useEffect, useState } from 'react'

/**
 * Runs an async loader whenever `key` changes.
 * `data` keeps the last result; `loading` is true until the result for the current key arrives.
 */
export function useAsync<T>(load: () => Promise<T>, key: string = ''): { data: T | undefined; loading: boolean } {
  const [state, setState] = useState<{ key: string | null; data: T | undefined }>({ key: null, data: undefined })
  useEffect(() => {
    let alive = true
    load().then((data) => {
      if (alive) setState({ key, data })
    })
    return () => {
      alive = false
    }
    // `load` is recreated each render; `key` is the real dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return { data: state.data, loading: state.key !== key }
}
