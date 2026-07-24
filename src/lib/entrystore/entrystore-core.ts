/* eslint-disable no-unused-vars */
import type { Entry, EntryStore } from "@entryscape/entrystore-js";

import type { EnvSettings } from "@/env/env-settings";
import type { OrganisationData } from "@/types/organisation";

// Core EntryStore Types
export enum ESType {
  unknown = "unknown",
  literal_s = "literal_s",
  literal = "literal",
  uri = "uri",
  wildcard = "wildcard",
}

export enum ESRdfType {
  dataset = "http://www.w3.org/ns/dcat#Dataset",
  spec_profile = "http://www.w3.org/ns/dx/prof/Profile",
  spec_standard = "http://purl.org/dc/terms/Standard",
  term = "http://www.w3.org/2004/02/skos/core#Concept",
  term_scheme = "http://www.w3.org/2004/02/skos/core#ConceptScheme",
  term_class = "http://www.w3.org/2000/01/rdf-schema#Class",
  term_property = "http://www.w3.org/1999/02/22-rdf-syntax-ns#Property",
  ontology = "http://www.w3.org/2002/07/owl#Ontology",
  data_service = "esterms:IndependentDataService",
  served_by_data_service = "esterms:ServedByDataService",
  hvd = "http://data.europa.eu/eli/reg_impl/2023/138/oj",
  organisation = "http://xmlns.com/foaf/0.1/Agent",
  national_data = "http://purl.org/dc/terms/subject",
  dataset_series = "http://www.w3.org/ns/dcat#DatasetSeries",
  spec = "http://purl.org/dc/terms/conformsTo",
  classification = "http://www.w3.org/ns/dcat#classification",
  access_right = "http://purl.org/dc/terms/accessRights",
  access_right_public = "http://purl.org/dc/terms/accessRights:PUBLIC",
}

// Facet Types
export interface ESFacetFieldValue {
  name: string;
  count: number;
}

export interface ESFacetField {
  name: string;
  predicate: string;
  type: ESType;
  valueCount: number;
  values: ESFacetFieldValue[];
}

// Provider Types
export type PageType =
  | "dataset"
  | "dataset-series"
  | "dataservice"
  | "apiexplore"
  | "organisation"
  | "terminology"
  | "data-vocabulary"
  | "specification"
  | "concept"
  | "class"
  | "property"
  | "mqa";

/** The two physical EntryStores a page can use. */
export type EntryStoreName = "admin" | "editera";

/** Canonical pretty-URL prefixes for resource pages. */
export type RedirectPath =
  | "/concepts"
  | "/specifications"
  | "/terminology"
  | "/class"
  | "/property";

/** Page types routed through the resolver (existence check + optional redirect). */
export type ResolverPageType =
  | "specification"
  | "terminology"
  | "concept"
  | "class"
  | "property"
  | "data-vocabulary";

/**
 * Per-page routing config. `store` is required for every page; `pathPrefix`
 * and `redirectPath` exist only for resolver pages (those reachable by URI).
 */
export interface RouteConfig {
  store: EntryStoreName;
  pathPrefix?: string;
  redirectPath?: RedirectPath;
}

/**
 * Single source of truth for which store each page uses and — for resolver
 * pages — its URI/redirect paths. `satisfies Record<PageType, …>` forces every
 * PageType to be listed, so a new page can't be added without a store.
 */
export const ROUTE_CONFIG = {
  dataset: { store: "admin" },
  "dataset-series": { store: "admin" },
  dataservice: { store: "admin" },
  apiexplore: { store: "admin" },
  organisation: { store: "admin" },
  mqa: { store: "admin" },
  specification: {
    store: "admin",
    pathPrefix: "/specifications",
    redirectPath: "/specifications",
  },
  "data-vocabulary": { store: "admin" },
  terminology: {
    store: "editera",
    pathPrefix: "/concepts",
    redirectPath: "/terminology",
  },
  concept: {
    store: "editera",
    pathPrefix: "/concepts",
    redirectPath: "/concepts",
  },
  class: { store: "editera", redirectPath: "/class" },
  property: { store: "editera", redirectPath: "/property" },
} as const satisfies Record<PageType, RouteConfig>;

/** A label that is optionally a link (url absent/empty ⇒ render as text). */
export interface LabelLink {
  title: string;
  url?: string;
}

export interface DownloadFormat {
  title: string;
  url: string;
}

// Entry Types
export interface ESEntry {
  env: EnvSettings;
  entrystore: EntryStore;
  entry: Entry;
  loading: boolean;
  title: string;
  description: string;
  relatedResource?: LabelLink;
  termPublisher?: string;
  definition?: string;
  conformsTo?: string[];
  hasResource?: string[];
  image?: string;
  address: string;
  context: string;
  esId: string;
  contact?: LabelLink;
  relatedSpecifications?: LabelLink[];
  relatedSpecificationsInteroperable?: LabelLink[];
  domain?: LabelLink;
  range?: LabelLink;
  keywords?: string[];
  downloadFormats?: DownloadFormat[];
  mqaCatalog?: LabelLink | null;
  relatedDatasetSeries?: LabelLink[];
  organisationData?: OrganisationData;
  relatedDatasets?: LabelLink[];
  relatedDatasetsGrunddata?: LabelLink[];
  introducedClasses?: LabelLink[];
  introducedProperties?: LabelLink[];
  reusedClasses?: LabelLink[];
  reusedProperties?: LabelLink[];
}
