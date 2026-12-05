/**
 * -------------------------------------
 * File: serialize-professional.js
 *
 * Purpose: make a full professional record (getProfessionalDetail) safe to
 * pass into Client Components. Prisma's Decimal fields (service price,
 * address lat/long) are class instances, not plain objects, so they can't
 * cross the Server -> Client boundary — convert them to plain numbers.
 * -------------------------------------
 */

const toNumber = (value) => (value != null ? Number(value) : null);

export function serializeProfessional(professional) {
  return {
    ...professional,
    address: professional.address && {
      ...professional.address,
      latitude: toNumber(professional.address.latitude),
      longitude: toNumber(professional.address.longitude),
    },
    services: professional.services.map((service) => ({
      ...service,
      price: toNumber(service.price),
      service: service.service && { ...service.service, price: toNumber(service.service.price) },
    })),
  };
}
