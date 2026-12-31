import ErrorHandler from "./error.js";

export const requireTenant = (req, res, next) => {
  if (!req.user || !req.user.institutionId) {
    return next(
      new ErrorHandler(
        "Institution context is required for this resource!",
        403
      )
    );
  }
  req.institutionId = req.user.institutionId;
  next();
};

export const buildTenantFilter = (req, extra = {}) => {
  if (req.user?.institutionId) {
    return { institutionId: req.user.institutionId, ...extra };
  }
  return { ...extra };
};

export const assertSameTenant = (resource, req, next) => {
  if (!resource) {
    next(new ErrorHandler("Record not found!", 404));
    return false;
  }
  if (
    req.user?.institutionId &&
    resource.institutionId &&
    resource.institutionId.toString() !== req.user.institutionId.toString()
  ) {
    next(new ErrorHandler("Access denied across institutions!", 403));
    return false;
  }
  return true;
};
