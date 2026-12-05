type SuccessfulServerFunctionResult<T = unknown> = {
  success: true;
  message: string;
  data?: T;
};
type FailedServerFunctionResult = {
  success: false;
  message: string;
  data?: never;
};
type MergedServerFunctionResult<T = unknown> =
  SuccessfulServerFunctionResult<T> | FailedServerFunctionResult;

export type ServerFunctionResult<T = unknown> = MergedServerFunctionResult<T>;
