// leaflet.heat is a classic script that expects a global L; this module runs before it is imported.
import L from "leaflet";

if (typeof window !== "undefined") (window as unknown as { L: typeof L }).L = L;
