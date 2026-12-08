import type { AppParams } from "../window-manager"

export type AppProps = {
  params?: AppParams
  /** Changes every time the app is (re)opened, even if it was already open. */
  nonce: number
  active: boolean
}
