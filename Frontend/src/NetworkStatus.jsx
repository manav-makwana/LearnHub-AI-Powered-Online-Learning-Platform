import { useNetworkStatus } from "./utils/useNetworkStatus";
import { NoInternetPage } from "./Pages";

function NetworkStatus({ children }) {
  const isOnline = useNetworkStatus();

  if (!isOnline) {
    return <NoInternetPage />;
  }

  return children;
}

export default NetworkStatus;
