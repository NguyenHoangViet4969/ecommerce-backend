import amqp from 'amqplib';

const runConsumer = async () => {
    try {
      const connection = await amqp.connect('amqp://guest:123456@localhost');
      const channel = await connection.createChannel();
      const queueName = 'hello';
      await channel.assertQueue(queueName, { durable: true });

      // Receive message from queue
      channel.consume(queueName, (msg) => {
        console.log(" [x] Received '%s'", msg.content.toString());
      }, { noAck: true });
    } catch (error) {
      console.log(error);
    }
}
