'use strict';

import amqp from 'amqplib'
async function consumerOrderedMessage() {
  const connection = await amqp.connect('amqp://guest:123456@localhost')
  const channel = await connection.createChannel()

  const queueName = 'ordered-queued-message'
  await channel.assertQueue(queueName, {
    durable: true
  })

  // Set prefetch to 1 to ensure that the consumer processes one message at a time
  channel.prefetch(1);
  
  channel.consume(queueName, (msg) => {
    const message = msg.content.toString();

    setTimeout(() => {
      console.log('processed: ', message);
      channel.ack(msg)
    }, Math.random() * 1000);
  })

}

consumerOrderedMessage().catch(err => console.error(err))