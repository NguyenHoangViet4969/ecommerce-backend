import redisPubsubService from "../services/redisPubsub.service.js";

class InventoryServiceTest {

  constructor() {
    redisPubsubService.subscribe('purchase_events', (channel, message) => {
      InventoryServiceTest.updateInventory(message);
    })
  }

static updateInventory({productId, quantity}) {
    console.log(`Updated inventory ${productId} with quantity ${quantity}`);
  }

}

export default new InventoryServiceTest();

