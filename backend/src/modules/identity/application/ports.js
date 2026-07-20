/**
 * PORT — kontrak keluar milik lapisan Application.
 *
 * Inversi dependensi (huruf D pada SOLID): lapisan Application yang MENDEFINISIKAN
 * bentuk kontrak ini; lapisan Infrastructure yang MENGIMPLEMENTASIKANNYA. Arah
 * ketergantungan menunjuk ke dalam, sehingga PostgreSQL dan Redis menjadi detail
 * yang dapat diganti tanpa menyentuh satu baris pun logika use case.
 *
 * Dalam JavaScript, kontrak ini tidak dipaksakan compiler. Karena itu ia
 * dituliskan sebagai JSDoc typedef — agar editor tetap memberi pelengkapan
 * otomatis, dan agar peninjau kode punya satu berkas untuk memeriksa apakah
 * sebuah adapter benar-benar memenuhi kontraknya.
 *
 * @typedef {Object} UserRepository
 * @property {(client: any, kind: string, value: string) => Promise<object|null>} findByIdentifier
 * @property {(client: any, id: string) => Promise<object|null>} findById
 * @property {(client: any, user: object) => Promise<object>} insert
 * @property {(client: any, id: string, patch: object) => Promise<void>} updateLockState
 *
 * @typedef {Object} WorkspaceRepository
 * @property {(client: any, workspace: object) => Promise<object>} insertPersonal
 * @property {(client: any, userId: string) => Promise<object|null>} findPersonalByOwner
 * @property {(client: any, userId: string) => Promise<object[]>} listForUser
 *
 * @typedef {Object} SessionRepository
 * @property {(client: any, session: object) => Promise<object>} insert
 * @property {(client: any, tokenHash: Buffer) => Promise<object|null>} findActiveByHash
 * @property {(client: any, id: string) => Promise<void>} revoke
 * @property {(client: any, userId: string) => Promise<void>} revokeAllForUser
 *
 * @typedef {Object} OtpStore
 * @property {(key: string, codeHash: string, ttlSeconds: number) => Promise<void>} put
 * @property {(key: string) => Promise<{codeHash: string, attempts: number}|null>} get
 * @property {(key: string) => Promise<number>} incrementAttempts
 * @property {(key: string) => Promise<void>} remove
 *
 * @typedef {Object} OtpSender
 * @property {(kind: string, destination: string, code: string) => Promise<void>} send
 *
 * @typedef {Object} TokenService
 * @property {(payload: object) => string} issueAccessToken
 * @property {(token: string) => object} verifyAccessToken
 * @property {() => {token: string, hash: Buffer}} issueRefreshToken
 * @property {(token: string) => Buffer} hashRefreshToken
 *
 * @typedef {Object} Clock
 * @property {() => Date} now
 * @property {() => number} epochMs
 */

export {};
