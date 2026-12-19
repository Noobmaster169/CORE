export type Fill = {
  venue: string, account: string, market: string, order: string, execution: string,
  quantity: number, level: number
}

export function decode(input: unknown): Fill {
  if (!input || typeof input !== 'object') throw Error('missing fill')
  const {venue, account, market, order, execution, quantity, level} = input as Fill
  if (![venue, account, market, order, execution].every(
    id => typeof id === 'string' && id.length && id.trim() === id
  )) throw Error('invalid identity')
  if (!Number.isSafeInteger(quantity) || quantity <= 0 ||
      !Number.isSafeInteger(level) || level < 0 || !Number.isSafeInteger(level + 1))
    throw Error('invalid units')
  return {venue, account, market, order, execution, quantity, level}
}
