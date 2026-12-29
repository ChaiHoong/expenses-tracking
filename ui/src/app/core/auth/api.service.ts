import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface WeatherForecast {
  date: string;
  temperatureC: number;
  temperatureF: number;
  summary: string | null;
}

export interface SignupDetails {
  email: string;
  password: string;
  name: string;
}

export interface LoginDetails {
  email: string;
  password: string;
  keepLoggedIn: boolean;
}
export interface UserResponse {
  id: number;
  email: string;
  name: string;
}

export interface LoginResponse {
  token: string;
  user: UserResponse;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  // Test endpoint from the .NET template, used to check the connection
  getWeatherForecast(): Observable<WeatherForecast[]> {
    return this.http.get<WeatherForecast[]>(`${this.baseUrl}/weatherforecast`);
  }
  
  sendSignup(payload: SignupDetails): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.baseUrl}/signup`, payload)
  }

  sendLogin(payload: LoginDetails): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, payload,
      {withCredentials: true}
    )
  }

  refreshSession(): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login/refresh`, {},
      {withCredentials: true}
    )
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/login/logout`, {},
      {withCredentials: true}
    )
  }
}
