/** Why a profile cannot be written. */
export type PoolProfileRefusal =
    | 'NameInvalid'
    | 'NameTooLong'
    | 'NameRequired'
    | 'UrlInvalid'
    | 'UrlNotHttps'
    | 'UrlHasCredentials'
    | 'TooLong';
