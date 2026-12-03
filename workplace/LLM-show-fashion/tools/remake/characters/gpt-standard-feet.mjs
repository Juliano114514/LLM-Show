// Standard-only registration. The pumps keep the R06 transforms; the bare
// feet are constructed inside those existing volumes, never by moving shoes.
export const gptStandardPumpTransforms={
 far:'translate(73.4 192.2) rotate(22) scale(.85) translate(-74.9 -207.2)',
 near:'translate(63.4 197.65) rotate(-2) translate(-29.65 -198.5)',
};
export const gptStandardFootContacts={
 near:{ankleCenter:[63.4,197.65],heel:[62.9,205.7],forefoot:[63.7,211.9],toePlaneY:216.7},
 far:{ankleCenter:[74.4,192.3],heel:[72.5,196.4],arch:[77.2,200.2],forefoot:[83.2,202.4],toe:[85.4,203.5]},
};
