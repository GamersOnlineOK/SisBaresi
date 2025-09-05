const componerPedido = async(orders, batchSize, savedOrders) => {
    for (let i = 0; i < orders.length; i += batchSize) {
      const batch = orders.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(async (order) => {
          try {
            const orderData = {
              woocommerceId: order.id,
              billing: {
                firstName: order.billing.first_name,
                lastName: order.billing.last_name,
                email: order.billing.email,
                phone: order.billing.phone,
                address: {
                  line1: order.billing.address_1,
                  line2: order.billing.address_2 || '',
                  city: order.billing.city,
                  state: order.billing.state,
                  postcode: order.billing.postcode,
                  country: order.billing.country,
                },
              },
              lineItems: order.line_items.map(item => ({
                productId: item.product_id,
                name: item.name,
                quantity: item.quantity,
                price: parseFloat(item.price),
              })),
              createdAt: order.date_created ? new Date(order.date_created) : new Date(),
            };

            // Guardar con timeout explícito
            const savedOrder = await Order.findOneAndUpdate(
              { woocommerceId: order.id },
              orderData,
              { 
                upsert: true,
                new: true,
                maxTimeMS: 20000, // 20 segundos por operación
              }
            );

            return savedOrder;
          } catch (error) {
            console.error(`Error al procesar el pedido ${order.id}:`, error);
            return null;
          }
        })
      );

      savedOrders.push(...batchResults.filter(Boolean));
    }
}
export default componerPedido;