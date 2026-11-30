/** The map package imports its types from a module that is not published with it. */
declare module "svg-maps__common" {
  export type Map = {
    label: string;
    viewBox: string;
    locations: Array<{ id: string; name: string; path: string }>;
  };
}
