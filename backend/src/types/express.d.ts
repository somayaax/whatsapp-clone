declare global {
  namespace Express {
    interface Request {
      userId?: string;
      jti?: string;
    }
  }
}

export {};
