import { DatabaseSync } from 'node:sqlite'

export function fakeVenue(path: string) {
  const ledger = new DatabaseSync(path)
  ledger.exec('CREATE TABLE IF NOT EXISTS sells (clientId INTEGER, quantity INTEGER, level INTEGER)')
  return {
    ledger,
    submit(id: number, quantity: number, level: number, loseReply: boolean) {
      ledger.prepare('INSERT INTO sells VALUES (?,?,?)').run(id, quantity, level)
      if (loseReply) throw Error('reply lost')
    }
  }
}
