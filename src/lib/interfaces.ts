export interface TemplateFeatureConfig {
  name: string;
  condition?: string;
}

export type TemplateFeature = string | TemplateFeatureConfig;

export class Template {
  constructor() {
    this.gateway = "apigee";
    this.schemaVersion = "1.0.0";
  }
  name: string = "";
  displayName?: string = "";
  yamlName?: string;
  uid?: string;
  type: string = "template";
  gateway: string = "apigee";
  schemaVersion: string = "1.0.0"
  priority?: number;
  description: string = "";
  serviceAccount?: string;
  features: TemplateFeature[] = [];
  parameters: Parameter[] = [];
  defaultEndpoint?: ProxyEndpoint;
  defaultTarget?: ProxyTarget;
  endpoints: Endpoint[] = [];
  targets: Target[] = [];
  tests?: Test[] = [];
}

export class TemplateFeatureRef {
  name: string = "";
  id: string = "";
}

export class Test {
  name: string = "";
  description?: string = "";
  url: string = "";
  path?: string = "";
  method?: string = "";
  headers?: string[] = [];
  request?: string = "";
  queryParams?: string[] = [];
  variables?: string[] = [];
  assertions: string[] = [];
}

export class Proxy {
  constructor() {
    this.gateway = "apigee";
    this.schemaVersion = "1.0.0";
  }
  name: string = "";
  displayName?: string = "";
  uid?: string;
  type: string = "proxy";
  gateway: string = "apigee";
  schemaVersion: string = "1.0.0"
  priority?: number;
  categories?: string[] = [];
  description: string = "";
  serviceAccount?: string;
  documentation?: string = "";
  parameters: Parameter[] = [];
  endpoints: ProxyEndpoint[] = [];
  targets: ProxyTarget[] = [];
  policies: Policy[] = [];
  resources: Resource[] = [];
  tests?: Test[] = [];
}

export class Endpoint {
  name: string = "";
  basePath: string = "";
  routes: Route[] = [];
}

export class ProxyEndpoint extends Endpoint {
  flows: Flow[] = [];
  postClientFlow?: Flow;
  faultRules?: Flow[] = [];
  defaultFaultRule?: FaultRule;
}

export class Route {
  name: string = "";
  condition?: string;
  target?: string;
}

export class Flow {
  name: string;
  mode?: string;
  position?: string;
  condition?: string;
  steps: Step[] = [];

  constructor(name: string, mode: string = "", condition: string = "") {
    this.name = name;
    if (mode) this.mode = mode;
    if (condition) this.condition = condition;
  }
}

export class Step {
  name: string = "";
  condition?: string;
}

export class FaultRule extends Flow {
  alwaysEnforce: boolean = false;
}

export class Target {
  name: string = "";
  url: string = "";
  auth?: string;
  scopes?: string[];
  aud?: string;
}

export class ProxyTarget extends Target {
  flows: Flow[] = [];
  faultRules?: Flow[] = [];
  defaultFaultRule?: FaultRule;
  httpTargetConnection?: any;
  localTargetConnection?: any;
}

export class Policy {
  name: string = "";
  type: string = "";
  content: any;
}

export class Resource {
  name: string = "";
  type: string = "";
  content: string = "";
}

export class Feature {
  constructor() {
    this.gateway = "apigee";
    this.schemaVersion = "1.0.0";
  }
  name: string = "";
  displayName?: string = "";
  yamlName?: string;
  uid?: string;
  type: string = "feature";
  description: string = "";
  serviceAccount?: string;
  documentation?: string = "";
  gateway: string = "apigee";
  schemaVersion: string = "1.0.0"
  priority?: number;
  categories?: string[] = [];
  parameters: Parameter[] = [];
  defaultEndpoint?: ProxyEndpoint;
  defaultTarget?: ProxyTarget;
  endpoints: ProxyEndpoint[] = [];
  targets: ProxyTarget[] = [];
  policies: Policy[] = [];
  resources: Resource[] = [];
  tests?: Test[] = [];
}

export class Parameter {
  name: string = "";
  paths?: string[] = [];
  displayName: string = "";
  description: string = "";
  maps: { [key: string]: string } = {};
  examples: string[] = [];
  default: string = "";
}

export class ApigeeConfig {
  org?: any;
  environments?: any;
  environmentGroups?: any;
}

export class ProductAttribute {
  name: string = "";
  value: string = "";
}

export class ProductQuota {
  limit?: string;
  interval?: string;
  timeUnit?: string;
}

export class ProductOperation {
  name?: string;
  methods?: string[] = [];
  quota?: ProductQuota;
  attributes?: ProductAttribute[] = [];
}

export class ProductOperationConfig {
  apiSource: string = "";
  operations?: ProductOperation[] = [];
  attributes?: ProductAttribute[] = [];
}

export class ProductLlmOperation {
  name?: string;
  methods?: string[] = [];
  model?: string;
  models?: string[] = [];
  quota?: ProductQuota;
  llmTokenQuota?: ProductQuota;
  tokenQuota?: ProductQuota;
  attributes?: ProductAttribute[] = [];
}

export class ProductLlmOperationConfig {
  apiSource: string = "";
  operations?: ProductLlmOperation[] = [];
  llmOperations?: ProductLlmOperation[] = [];
  attributes?: ProductAttribute[] = [];
}

export class ProductPayloadOperation {
  protocol?: string = "MCP";
  name?: string;
  operation?: string;
  methods?: string[];
  quota?: ProductQuota;
  attributes?: ProductAttribute[];
}

export class ProductPayloadOperationConfig {
  apiSource: string = "";
  protocol?: string = "MCP";
  operations?: (ProductPayloadOperation | string)[] = [];
  attributes?: ProductAttribute[];
}

export class ProductGraphqlOperation {
  operation?: string;
  operationTypes?: string[];
  quota?: ProductQuota;
  attributes?: ProductAttribute[];
}

export class ProductGraphqlOperationConfig {
  apiSource: string = "";
  operations?: ProductGraphqlOperation[] = [];
  attributes?: ProductAttribute[];
}

export class ProductGrpcOperation {
  service?: string;
  methods?: string[];
  quota?: ProductQuota;
  attributes?: ProductAttribute[];
}

export class ProductGrpcOperationConfig {
  apiSource: string = "";
  operations?: ProductGrpcOperation[] = [];
  attributes?: ProductAttribute[];
}

export class Product {
  constructor() {
    this.gateway = "apigee";
    this.schemaVersion = "1.0.0";
  }
  name: string = "";
  displayName?: string = "";
  uid?: string;
  type: string = "product";
  gateway: string = "apigee";
  schemaVersion: string = "1.0.0";
  priority?: number;
  description: string = "";
  access?: "public" | "private" | "internal" | string = "public";
  approvalType?: "auto" | "manual" | string = "auto";
  attributes?: ProductAttribute[] = [];
  environments?: string[] = [];
  proxies?: string[] = [];
  apiResources?: string[] = [];
  quota?: string;
  quotaInterval?: string;
  quotaTimeUnit?: string;
  scopes?: string[] = [];
  operations?: ProductOperationConfig[] = [];
  llmOperations?: ProductLlmOperationConfig[] = [];
  payloadOperations?: ProductPayloadOperationConfig[] = [];
  graphqlOperations?: ProductGraphqlOperationConfig[] = [];
  grpcOperations?: ProductGrpcOperationConfig[] = [];
}

export class Products extends Product {}

export class UserAttribute {
  name: string = "";
  value: string = "";
}

export class UserCredential {
  consumerKey?: string = "";
  consumerSecret?: string = "";
  key?: string;
  secret?: string;
  status?: string = "approved";
  expiresAt?: string;
  issuedAt?: string;
  apiProducts?: string[] = [];
  products?: string[] = [];
  scopes?: string[] = [];
  attributes?: UserAttribute[] = [];
}

export class UserApp {
  name: string = "";
  displayName?: string = "";
  description?: string = "";
  callbackUrl?: string = "";
  status?: string = "approved";
  keyExpiresIn?: string;
  apiProducts?: string[] = [];
  products?: string[] = [];
  scopes?: string[] = [];
  attributes?: UserAttribute[] = [];
  credentials?: UserCredential[] = [];
  keys?: UserCredential[] = [];
}

export class User {
  constructor() {
    this.gateway = "apigee";
    this.schemaVersion = "1.0.0";
  }
  name: string = "";
  displayName?: string = "";
  uid?: string;
  type: string = "user";
  gateway: string = "apigee";
  schemaVersion: string = "1.0.0";
  priority?: number;
  email: string = "";
  firstName?: string = "";
  lastName?: string = "";
  userName?: string = "";
  status?: string = "active";
  attributes?: UserAttribute[] = [];
  apps?: UserApp[] = [];
}

export class Users extends User {}

export class Kvm {
  name: string = "";
  type?: "environment" | "proxy" | string = "environment";
  proxy?: string;
  values: { [key: string]: string } = {};
}

export class KVM extends Kvm {}

export class DataCollector {
  constructor() {
    this.gateway = "apigee";
    this.schemaVersion = "1.0.0";
  }
  name: string = "";
  displayName?: string = "";
  uid?: string;
  type: string = "datacollector";
  gateway: string = "apigee";
  schemaVersion: string = "1.0.0";
  priority?: number;
  description: string = "";
  collectorType?: "STRING" | "INTEGER" | "FLOAT" | "BOOLEAN" | "LONG" | string = "STRING";
  dataType?: string;
  createdAt?: string;
  lastModifiedAt?: string;
}

export class DataCollectors extends DataCollector {}

export class ReportMetric {
  name: string = "";
  function?: "sum" | "avg" | "min" | "max" | string = "sum";
  alias?: string;
  operator?: string;
  value?: string;
}

export class CustomReport {
  constructor() {
    this.gateway = "apigee";
    this.schemaVersion = "1.0.0";
  }
  name: string = "";
  displayName?: string = "";
  uid?: string;
  type: string = "report";
  gateway: string = "apigee";
  schemaVersion: string = "1.0.0";
  priority?: number;
  description: string = "";
  chartType?: "COLUMN" | "LINE" | "column" | "line" | string = "COLUMN";
  metrics: ReportMetric[] = [];
  dimensions: string[] = [];
  filter?: string;
  timeUnit?: string;
  sortOrder?: "DESC" | "ASC" | string;
  limit?: number;
  createdAt?: string;
  lastModifiedAt?: string;
}

export class CustomReports extends CustomReport {}
export class Report extends CustomReport {}
export class Reports extends CustomReport {}

export class Deployment {
  constructor() {
    this.gateway = "apigee";
    this.schemaVersion = "1.0.0";
  }
  name: string = "";
  displayName?: string = "";
  yamlName?: string;
  uid?: string;
  type: string = "deployment";
  gateway: string = "apigee";
  schemaVersion: string = "1.0.0";
  priority?: number;
  description: string = "";
  serviceAccount?: string;
  documentation?: string = "";
  environments?: string[] = [];
  parameters: Parameter[] = [];
  templates?: (string | Template)[] = [];
  proxies?: (string | Proxy)[] = [];
  features?: (string | Feature)[] = [];
  products?: (string | Product)[] = [];
  users?: (string | User)[] = [];
  kvms?: Kvm[] = [];
  dataCollectors?: (string | DataCollector)[] = [];
  reports?: (string | CustomReport)[] = [];
  customReports?: (string | CustomReport)[] = [];
  tests?: Test[] = [];
}

export class Deployments extends Deployment {}


