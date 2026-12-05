export type Mode = 'simple' | 'detailed';
export type Source = 'message' | 'call';
export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type Intensity = 'none' | 'mild' | 'moderate' | 'strong';

export interface ManipulationTactic {
  technique: string;
  detected: boolean;
  intensity: Intensity;
  evidence: string;
  evidence_in_text: boolean;
  explanation: string;
  counter_tip: string;
}

export interface SenderAnalysis {
  claimed_identity: string;
  what_they_want: string;
  impersonation_signs: string[];
  threats: string[];
  pressure_tactics: string[];
}

export interface UrlFlag {
  id: string;
  severity: 'low' | 'medium' | 'high';
  title: string;
  detail: string;
}

export interface UrlCheck {
  input: string;
  url: string;
  host: string;
  registered_domain: string;
  flags: UrlFlag[];
  risk_score: number;
  risk_level: RiskLevel;
}

export interface UrlAnalysis extends UrlCheck {
  short_warning: string;
  simple_explanation: string;
  safety_recommendations: string[];
  voice_warning_script: string;
  ai_explained: boolean;
  disclaimer: string;
  mode: Mode;
}

export interface AnalysisResult {
  risk_level: RiskLevel;
  risk_score: number;
  risk_reason: string;
  short_warning: string;
  simple_explanation: string;
  detailed_explanation: string;
  detected_manipulation_tactics: ManipulationTactic[];
  manipulation_summary: string;
  sender_analysis: SenderAnalysis;
  link_checks: UrlCheck[];
  evidence: string[];
  safety_recommendations: string[];
  voice_warning_script: string;
  disclaimer: string;
  mode: Mode;
  source: Source;
}
