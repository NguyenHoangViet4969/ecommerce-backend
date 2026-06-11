// import { createClient } from "redis";

// class RedisPubSubService {
//   constructor() {
//     this.subscriber = createClient();
//     this.publisher = createClient();

//     (async () => {
//       await this.subscriber.connect();
//       await this.publisher.connect();
//     })();
//   }

//   publish(channel, message) {
//     return new Promise(async (resolve, reject) => {
//       try {
//         const data = typeof message === "string" ? message : JSON.stringify(message);
//         const reply = await this.publisher.publish(channel, data);
//         resolve(reply); // số subscriber nhận được message
//       } catch (err) {
//         reject(err);
//       }
//     });
//   }

//   subscribe(channel, callback) {
//   this.subscriber.subscribe(channel, (message) => {
//     callback(channel, message);
//   });
// }

// }

// export default new RedisPubSubService();
