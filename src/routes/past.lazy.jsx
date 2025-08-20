import { useState, Suspense, use } from "react";
import { useQuery } from "@tanstack/react-query";
import { createLazyFileRoute } from '@tanstack/react-router'
import getPastOrders from "../api/getPastOrders";
import getPastOrder from '../api/getPastOrder';
import Modal from "../Modal";
import {priceConverter} from "../useCurrency";
import ErrorBoundary from "../ErrorBoundary";

export const Route = createLazyFileRoute("/past")({
  component: ErrorBoundaryWrappedPastOrderRoutes,
});
// https://github.com/TanStack/query/discussions/8064
// tanstack query with react 19 
function ErrorBoundaryWrappedPastOrderRoutes() {
  const [page, setPage] = useState(1);

  const loadedPromise = async () => {
    return useQuery({
      queryKey: ["past-orders", page],
      queryFn: () => getPastOrders(page),
      staleTime: 30000,
    })
  }

  console.log('loadedPromise', loadedPromise);

  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          <div className="past-orders">
            <h2>Loading Past Orders …</h2>
          </div>
        }
      >
        <PastOrdersRoute
          page={page}
          setPage={setPage}
          loadedPromise={loadedPromise}
        />
      </Suspense>
    </ErrorBoundary>
  );
}

function PastOrdersRoute({ page, setPage, loadedPromise }) {
  // page state initial set to 1
  // throw new Error("This is a test error in PastOrdersRoute");
  console.log('type of loaded promise', typeof loadedPromise, loadedPromise);
  const data = use(loadedPromise());
  console.log('data ===>', data)
  const [focusedOrder, setFocusedOrder] = useState(null);


  // 3 seconds stale time...
  // we want to be up to date quite often
  // but not to ofthen that were hammering the api
  // caching can be a nightmare however 

  // useful for only requesting something if another exists.
  const { isLoading: isFocusedOrderLoading, data: focusedOrderData } = useQuery({
    queryKey: ["past-order", focusedOrder],
    queryFn: () => getPastOrder(focusedOrder),
    enabled: !!focusedOrder, // only run this query if focusedOrder is not null
    staleTime: 24 * 60 * 60 * 1000,
  });

  return (
    <div className="past-orders">
      <table>
        <thead>
          <tr>
            <td>ID</td>
            <td>Date</td>
            <td>Time</td>
          </tr>
        </thead>
        <tbody>
          {data?.data?.map((order) => (
            <tr key={order.order_id}>
              <td>
                <button onClick={() => setFocusedOrder(order.order_id)}>
                  {order.order_id}
                </button>
              </td>
              <td>{order.date}</td>
              <td>{order.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="pages">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <div>{page}</div>
        <button disabled={data.length < 10} onClick={() => setPage(page + 1)}>
          Next
        </button>
      </div>
      {
        focusedOrder ? (
          <Modal>
            <h2>Order #{focusedOrder}</h2>
            {!isFocusedOrderLoading ? (
              <table>
                              <thead>
                <tr>
                  <td>Image</td>
                  <td>Name</td>
                  <td>Size</td>
                  <td>Quantity</td>
                  <td>Price</td>
                  <td>Total</td>
                </tr>
              </thead>
              <tbody>
                {focusedOrderData.orderItems.map((pizza) => (
                  <tr key={`${pizza.pizzaTypeId}_${pizza.size}`}>
                    <td>
                      <img src={pizza.image} alt={pizza.name} />
                    </td>
                    <td>{pizza.name}</td>
                    <td>{pizza.size}</td>
                    <td>{pizza.quantity}</td>
                    <td>{priceConverter(pizza.price)}</td>
                    <td>{priceConverter(pizza.total)}</td>
                  </tr>
                ))}
              </tbody>
              </table>
            ) : <p>Loading order details...</p>}
            <button onClick={() => setFocusedOrder(null)}>Close</button>
          </Modal>
        ) : null
      }
    </div>
  );
}

