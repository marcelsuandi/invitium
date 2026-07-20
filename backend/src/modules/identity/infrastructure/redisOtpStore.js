/**
 * Adapter Redis untuk OtpStore.
 *
 * OTP disimpan di Redis, bukan di PostgreSQL. Alasannya cocok dengan sifat
 * datanya: berumur pendek, bervolume tinggi, dan tidak perlu bertahan setelah
 * kedaluwarsa. Kedaluwarsa otomatis Redis menangani BR-002 tanpa satu pun
 * pekerjaan pembersihan terjadwal.
 *
 * Kode disimpan sebagai hash, bukan teks. Kebocoran Redis tidak boleh langsung
 * memberi penyerang kode masuk yang dapat dipakai.
 */
export function createRedisOtpStore({ redis }) {
  return {
    async put(key, codeHash, ttlSeconds) {
      await redis
        .multi()
        .hset(key, { codeHash, attempts: '0' })
        .expire(key, ttlSeconds)
        .exec();
    },

    async get(key) {
      const data = await redis.hgetall(key);
      if (!data || !data.codeHash) return null;
      return { codeHash: data.codeHash, attempts: Number(data.attempts ?? 0) };
    },

    async incrementAttempts(key) {
      return redis.hincrby(key, 'attempts', 1);
    },

    async remove(key) {
      await redis.del(key);
    },
  };
}
