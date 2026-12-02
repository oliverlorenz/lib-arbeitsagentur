import type { AxiosInstance } from 'axios';
import { JobSearchMapper } from './job-search.mapper.js';
import type {
  JobDetails,
  JobSearchParams,
  JobSearchResponse,
  RawJobDetails,
  RawJobSearchResponse,
} from './job-search.types.js';

const BASE_URL = 'https://rest.arbeitsagentur.de/jobboerse/jobsuche-service';
const API_KEY = 'jobboerse-jobsuche';

export class JobSearchService {
  public static createInstance(axios: AxiosInstance): JobSearchService {
    return new JobSearchService(axios);
  }

  constructor(private readonly axios: AxiosInstance) {}

  public async searchJobs(params: JobSearchParams = {}): Promise<JobSearchResponse | undefined> {
    const response = await this.axios.get<RawJobSearchResponse>(`${BASE_URL}/pc/v6/jobs`, {
      headers: { 'X-API-Key': API_KEY },
      params: JobSearchMapper.toQueryParams(params),
    });
    return JobSearchMapper.fromApiSearchResponse(response.data);
  }

  public async searchJobsOrFail(params?: JobSearchParams): Promise<JobSearchResponse> {
    const result = await this.searchJobs(params);
    if (!result) throw new Error('Failed to search jobs: No response');
    return result;
  }

  public async getJob(referenceNumber: string): Promise<JobDetails | undefined> {
    const encryptedJobCode = btoa(referenceNumber);
    const response = await this.axios.get<RawJobDetails>(
      `${BASE_URL}/pc/v4/jobdetails/${encryptedJobCode}`,
      {
        headers: { 'X-API-Key': API_KEY },
      },
    );
    return JobSearchMapper.fromApiJobDetails(response.data);
  }

  public async getJobOrFail(referenceNumber: string): Promise<JobDetails> {
    const result = await this.getJob(referenceNumber);
    if (!result) throw new Error(`Failed to get job ${referenceNumber}: No response`);
    return result;
  }
}
