/**
 * What an EVM chain's ISMP host logs when it handles a request from Orbinum:
 * `PostRequestHandled(bytes32 commitment, address relayer)`, the commitment indexed.
 * Fetching the logs is the host's (its own RPC and limits); reading one is shared.
 */
export { POST_REQUEST_HANDLED_TOPIC } from './post-request-handled-topic';
export { postRequestHandledRelayer } from './post-request-handled-relayer';
