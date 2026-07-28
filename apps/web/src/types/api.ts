export type LogLevel = "Trace" | "Debug" | "Information" | "Warning" | "Error" | "Critical";

export interface CreateLogEntryRequest {
  application: string;
  env?: string;
  machine?: string;
  level?: LogLevel;
  message: string;
  category?: string;
  source?: string;
  userId?: string;
  correlationId?: string;
  requestId?: string;
  timestamp?: string;
  durationMs?: number;
  tags?: string[];
  metadata?: MetadataEntry[];
  exception?: ExceptionInfoDto;
}

export interface MetadataEntry {
  key: string;
  value: unknown;
}

export interface ExceptionInfoDto {
  type: string;
  message: string;
  stackTrace?: string;
  innerException?: ExceptionInfoDto;
}

export interface LogEntryResponse {
  id: string;
  application: string;
  environment: string;
  machine: string;
  level: LogLevel;
  message: string;
  category?: string;
  source?: string;
  userId?: string;
  correlationId?: string;
  requestId?: string;
  timestamp: string;
  durationMs?: number;
  tags: string[];
  metadata: MetadataEntry[];
  exception?: ExceptionInfoDto;
}

export interface SearchLogsRequest {
  application?: string;
  level?: LogLevel;
  machine?: string;
  from?: string;
  to?: string;
  textSearch?: string;
  correlationId?: string;
  userId?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDescending?: boolean;
}

export interface PagedLogResponse {
  items: LogEntryResponse[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface BulkInsertRequest {
  logs: CreateLogEntryRequest[];
}

export interface BulkInsertResponse {
  insertedCount: number;
}

export interface ErrorsPerDayResponse {
  date: string;
  count: number;
}

export interface TopApplicationResponse {
  application: string;
  totalCount: number;
  errorCount: number;
  lastLog: string;
}

export interface ErrorsByLevelResponse {
  level: string;
  count: number;
}

export interface TopMachineResponse {
  machine: string;
  totalLogs: number;
  errorCount: number;
  applications: string[];
}

export interface HealthCheckResponse {
  status: string;
  checks: HealthCheckEntry[];
  totalDuration: number;
}

export interface HealthCheckEntry {
  name: string;
  status: string;
  duration: number;
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  traceId?: string;
}
