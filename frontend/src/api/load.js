import axiosClient from "./axiosClient";

export default async function load(name, url, error, { key = name, params } = {}) {
  try {
    return { [key]: (await axiosClient.get(url, { params })).data, [`${name}Loading`]: false, [`${name}Error`]: null };
  } catch {
    return { [`${name}Loading`]: false, [`${name}Error`]: error };
  }
}