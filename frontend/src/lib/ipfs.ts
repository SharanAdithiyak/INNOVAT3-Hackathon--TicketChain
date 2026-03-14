import axios from "axios";

export interface TicketMetadata {
  name: string;
  description: string;
  image: string;
  attributes: Array<{ trait_type: string; value: string | number }>;
}

/**
 * Upload JSON metadata to IPFS via Pinata.
 * Falls back to a placeholder URI when keys are not set (local dev).
 */
export async function uploadMetadata(metadata: TicketMetadata): Promise<string> {
  const apiKey    = import.meta.env.VITE_PINATA_API_KEY;
  const secretKey = import.meta.env.VITE_PINATA_SECRET_KEY;

  if (!apiKey || apiKey === "your_pinata_api_key") {
    console.warn("Pinata keys not configured — using placeholder URI.");
    return `ipfs://QmLocalDev/${Date.now()}.json`;
  }

  const body = {
    pinataMetadata: { name: `ticket-${Date.now()}.json` },
    pinataContent:  metadata,
  };

  const res = await axios.post(
    "https://api.pinata.cloud/pinning/pinJSONToIPFS",
    body,
    {
      headers: {
        pinata_api_key:        apiKey,
        pinata_secret_api_key: secretKey,
        "Content-Type":        "application/json",
      },
    }
  );

  return `ipfs://${res.data.IpfsHash}`;
}

/** Convert ipfs:// URI to a public HTTP gateway URL. */
export function ipfsToHttp(uri: string): string {
  if (!uri) return "";
  if (uri.startsWith("ipfs://")) {
    return uri.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/");
  }
  return uri;
}
