// import {createClient} from 'redis';
// import {reservationInventory} from '../models/repositories/inventory.repo.js';
// const redisClient = createClient();

// redisClient.on('error', (err) => console.log('Redis Client Error', err));

// await redisClient.connect();

// const acquireLock = async (productId, quantity, cartId) => {
//   const key = `lock_v2023_${productId}`
//   const retryTimes = 10
//   const expireTime = 3000; // 3 seconds tam lock

//   for (let i = 0; i < retryTimes; i++) {
//     // tao mot key, thang nao nam giu duoc vao thanh toan
//     const result = await redisClient.set(key, expireTime.toString(), {
//       NX: true,
//       PX: expireTime
//     })

//     console.log(`result:::`, result)

//     // redis v4 trả về "OK" nếu set thành công hoặc null nếu không thành công
//     if (result === 'OK') {
//       // thao tac voi inventory
//       const isReservation = await reservationInventory({productId, quantity, cartId})
//       if (isReservation.modifiedCount) {
//         await redisClient.pExpire(key, expireTime) 
//         return key;
//       }
//       return null;
//     } else {
//       // chờ 50ms rồi thử tiếp
//       await new Promise((resolve) => setTimeout(resolve, 50))
//     }
//   }
// }

// const releaseLock = async (keyLock) => {
//   return await redisClient.del(keyLock)
// }

// export {acquireLock, releaseLock}