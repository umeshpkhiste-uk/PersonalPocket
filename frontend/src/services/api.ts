// Network boundary. PersonalPocket is offline by design: vault data never goes over the network,
// and nothing here may send record data. The QueryClient exists for any future non-vault fetches
// (e.g. app-update checks); the provider in app/_layout.tsx uses this instance, and inside
// components useQueryClient() returns the same one.
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient();
