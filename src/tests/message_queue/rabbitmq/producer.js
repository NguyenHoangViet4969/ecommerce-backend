import amqp from 'amqplib';

const message = 'new a product';

const runProducer = async () => {
    try {
      const connection = await amqp.connect('amqp://guest:123456@localhost');
      const channel = await connection.createChannel();
      const queueName = 'hello';
      await channel.assertQueue(queueName, { durable: true });

      // Send a message to the queue
      channel.sendToQueue(queueName, Buffer.from(message));
      console.log( `message sent: `, message);
      setTimeout(() => {
        connection.close();
        process.exit(0);
      }, 500);
    } catch (error) {
      console.log(error);
    }
}

runProducer().catch(console.error);