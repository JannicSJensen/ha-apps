import { Badge } from "@/components/ui/badge";
import { useHAConnection } from "@/lib/ha-service";

export function ConnectionStatus() {
  const { connectionState } = useHAConnection();
  
  return (
    <div className="flex items-center gap-2">
      {connectionState.connected ? (
        <Badge className="bg-green-500 text-white hover:bg-green-600">
          Connected
        </Badge>
      ) : (
        <Badge className="bg-red-500 text-white hover:bg-red-600">
          Disconnected
        </Badge>
      )}
    </div>
  );
}