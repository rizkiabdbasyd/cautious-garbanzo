export default async function authMiddleware(ctx: any) {
  const headers =
    ctx?.request?.headers ??
    ctx?.req?.headers ??
    ctx?.event?.headers ??
    ctx?.headers

  const auth =
    typeof headers?.get === 'function' ? headers.get('authorization') : headers?.authorization

  if (!auth && process.env.NODE_ENV !== 'development') {
    throw new Error('Unauthorized')
  }
  return
}
