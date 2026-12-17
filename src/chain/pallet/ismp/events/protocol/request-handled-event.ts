/**
 * `PostRequestHandled` / `GetRequestHandled` (`RequestResponseHandled`): a request or
 * response handled. Not "handled means inbound": a POST's fires on the DESTINATION, a
 * GET's on the ORIGIN. `relayer` is whoever submitted it, `0x` hex and NOT necessarily
 * an account: the host takes what the submitter signed with, up to 32 bytes
 * (`pallet-ismp/src/host.rs:351`), and a relaying script can put an ASCII tag there, so
 * decide what it is before displaying it as an address.
 */
export type RequestHandledEvent = {
    commitment: string;
    relayer: string;
};
