import { handleRequest } from './index.mjs';

export function serveFarmaRoute(pathname) {
  return (req, res) => {
    req.url = pathname;
    return handleRequest(req, res);
  };
}
