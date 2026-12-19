import { openStore } from '../src/store.ts'
import { processor } from '../src/fill-processor.ts'
import { A, B } from './helpers.ts'
const [, , path, mode, batch] = process.argv
const db = openStore(path)
const receive = processor(db, mode === 'control' ? 'control' : 'durable')
receive(A)
if (batch === 'both') receive(B)
db.close()
