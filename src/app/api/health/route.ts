/** Liveness check used by the Docker HEALTHCHECK and any load balancer. */
export const GET = () => Response.json({ status: 'ok' })
