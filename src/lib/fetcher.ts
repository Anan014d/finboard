import axios from "axios";
import { getCached, setCached } from "./cache";

export async function fetchApi(url: string) {
  const cached = getCached(url);
  if (cached) return cached;

  const res = await axios.get(url);
  setCached(url, res.data);
  return res.data;
}
