import amqp from 'amqplib';


// const log = console.log;
// console.log = function() {
//   log.apply(console, [new Date()].concat(arguments));
// }
const runProducer = async () => {
    try {
      const connection = await amqp.connect('amqp://guest:123456@localhost');
      const channel = await connection.createChannel();

      const notificationExchange = 'notificationEx'; // notificationEx direct 
      const notiQueue = 'notificationQueueProcess'; // assertQueue 
      const notificationExchangeDLX = 'notificationExDLX'; // dlxExchange direct 
      const notificationRoutingKeyDLX = 'notificationRoutingKeyDLX'; // routingKey for dlxExchange

      // 1. create Exchange 
      await channel.assertExchange(notificationExchange, 'direct', 
        { 
          durable: true // exchange vẫn còn sau khi RabbitMQ restart
        });

      // 2. create Queue
      const queueResult = await channel.assertQueue(notiQueue, { 
        exclusive : false,  // không bị ràng buộc với riêng connection hiện tại, các connection khác cũng có thể dùng
        deadLetterExchange: notificationExchangeDLX, // chỉ định exchange để gửi tin nhắn khi chúng bị từ chối hoặc hết hạn
        deadLetterRoutingKey: notificationRoutingKeyDLX // chỉ định routing key để sử dụng khi gửi tin nhắn đến exchange chết
      });

      // 3.bindQueue 
      await channel.bindQueue(queueResult.queue, notificationExchange);

      //4.Send a message to the queue
      const message = 'new a product';
      console.log(`Sending message: ${message}`);
      
      channel.sendToQueue(queueResult.queue, Buffer.from(message), {
        expiration: '10000' // thời gian sống của tin nhắn (10 giây)
      });
      setTimeout(() => {
        connection.close();
        process.exit(0);
      }, 500);
    } catch (error) {
      console.log(error);
    }
}

runProducer().catch(console.error);