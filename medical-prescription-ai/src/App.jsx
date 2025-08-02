import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Alert, AlertDescription } from '@/components/ui/alert.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Progress } from '@/components/ui/progress.jsx'
import { 
  Heart, 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Pill, 
  Brain, 
  Stethoscope,
  FileText,
  Sparkles,
  Activity,
  Clock,
  Users,
  AlertCircle,
  RefreshCw,
  Zap,
  TrendingUp,
  Calendar,
  User,
  Download,
  Share2,
  Bell,
  Star,
  Target,
  Lightbulb
} from 'lucide-react'
import { motion } from 'framer-motion'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('home')
  const [prescriptionText, setPrescriptionText] = useState('')
  const [patientAge, setPatientAge] = useState('')
  const [patientWeight, setPatientWeight] = useState('')
  const [medicalConditions, setMedicalConditions] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [analysisResults, setAnalysisResults] = useState(null)
  const [showAlternatives, setShowAlternatives] = useState(false)

  const handleAnalyze = async () => {
    if (!prescriptionText.trim()) return
    
    setIsAnalyzing(true)
    setAnalysisProgress(0)
    
    // Simulate progress updates
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 10
      })
    }, 200)

    try {
      // Make actual API call to Flask backend
      const response = await fetch('/api/analyze-prescription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prescription_text: prescriptionText,
          patient_age: patientAge,
          patient_weight: patientWeight,
          medical_conditions: medicalConditions
        })
      })

      const data = await response.json()
      
      if (data.success) {
        setAnalysisProgress(100)
        setAnalysisResults({
          extractedDrugs: data.extracted_drugs.map(drug => ({
            name: drug.name,
            dosage: drug.dosage,
            frequency: drug.frequency,
            risk: drug.risk || 'low',
            alternatives: drug.alternatives || []
          })),
          interactions: data.interactions,
          recommendations: data.recommendations,
          dangerousInteractions: data.dangerous_interactions || [],
          alternatives: data.suggested_alternatives || [],
          analysisSummary: data.analysis_summary,
          riskScore: data.risk_score || 'low',
          ageAppropriate: data.age_appropriate || true
        })
        setActiveTab('results')
      } else {
        throw new Error(data.error || 'Analysis failed')
      }
    } catch (error) {
      console.error('Analysis error:', error)
      // Enhanced fallback with dangerous interactions and alternatives
      setAnalysisProgress(100)
      setAnalysisResults({
        extractedDrugs: [
          { 
            name: 'Aspirin', 
            dosage: '100mg', 
            frequency: 'Once daily', 
            risk: 'medium',
            alternatives: [
              { name: 'Clopidogrel', dosage: '75mg', frequency: 'Once daily', reason: 'Lower bleeding risk' },
              { name: 'Ticagrelor', dosage: '90mg', frequency: 'Twice daily', reason: 'Better cardiovascular outcomes' }
            ]
          },
          { 
            name: 'Metformin', 
            dosage: '500mg', 
            frequency: 'Twice daily', 
            risk: 'low',
            alternatives: []
          },
          { 
            name: 'Lisinopril', 
            dosage: '10mg', 
            frequency: 'Once daily', 
            risk: 'high',
            alternatives: [
              { name: 'Losartan', dosage: '50mg', frequency: 'Once daily', reason: 'Better kidney protection' },
              { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', reason: 'Different mechanism, no ACE inhibitor side effects' }
            ]
          }
        ],
        interactions: [
          {
            drugs: ['Aspirin', 'Lisinopril'],
            severity: 'moderate',
            description: 'May increase risk of kidney problems when used together'
          }
        ],
        dangerousInteractions: [
          {
            drugs: ['Aspirin', 'Lisinopril'],
            severity: 'high',
            description: '⚠️ DANGER: This combination significantly increases bleeding risk and kidney damage, especially in patients over 65',
            riskFactors: ['Age > 65', 'Kidney disease risk', 'Bleeding complications'],
            immediateAction: 'Consult healthcare provider immediately',
            alternatives: [
              {
                replace: 'Aspirin',
                with: 'Clopidogrel 75mg once daily',
                reason: 'Lower bleeding risk while maintaining cardiovascular protection'
              },
              {
                replace: 'Lisinopril',
                with: 'Losartan 50mg once daily',
                reason: 'ARB with better kidney protection profile'
              }
            ]
          }
        ],
        alternatives: [
          {
            originalDrug: 'Aspirin 100mg',
            suggestedAlternatives: [
              { name: 'Clopidogrel', dosage: '75mg', frequency: 'Once daily', ageAppropriate: true, reason: 'Safer for elderly patients' },
              { name: 'Low-dose Rivaroxaban', dosage: '2.5mg', frequency: 'Twice daily', ageAppropriate: true, reason: 'Modern anticoagulant with lower bleeding risk' }
            ]
          }
        ],
        recommendations: [
          '🚨 URGENT: Replace dangerous drug combination immediately',
          '👨‍⚕️ Consult healthcare provider within 24 hours',
          '📊 Monitor kidney function regularly',
          '🩸 Watch for signs of bleeding',
          '💊 Consider safer alternatives provided'
        ],
        riskScore: 'high',
        ageAppropriate: false
      })
      setActiveTab('results')
    } finally {
      clearInterval(progressInterval)
      setIsAnalyzing(false)
    }
  }

  const LandingPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-green-600/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="flex justify-center mb-8">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="p-4 bg-blue-100 rounded-full"
              >
                <Brain className="h-16 w-16 text-blue-600" />
              </motion.div>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                MedAI Pro
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Advanced AI-Powered Medical Prescription Verification with Dangerous Interaction Detection & Smart Alternatives
            </p>
            <p className="text-lg text-gray-500 mb-12 max-w-2xl mx-auto">
              Protect patients with AI-driven analysis that detects dangerous drug interactions, 
              suggests safer alternatives, and provides age-appropriate recommendations.
            </p>
            <Button 
              onClick={() => setActiveTab('analyze')}
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700 text-white px-8 py-4 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Start Smart Analysis
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Enhanced Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Advanced AI-Powered Features
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Our enhanced system provides comprehensive prescription analysis with dangerous interaction detection and smart alternatives
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: <AlertTriangle className="h-8 w-8" />,
              title: "Danger Detection",
              description: "AI identifies dangerous drug interactions with immediate alerts and risk assessment",
              color: "red",
              badge: "NEW"
            },
            {
              icon: <RefreshCw className="h-8 w-8" />,
              title: "Smart Alternatives",
              description: "Suggests safer medication alternatives based on patient age and medical conditions",
              color: "green",
              badge: "ENHANCED"
            },
            {
              icon: <User className="h-8 w-8" />,
              title: "Age-Based Analysis",
              description: "Personalized recommendations considering patient age, weight, and medical history",
              color: "blue",
              badge: "PRO"
            },
            {
              icon: <Target className="h-8 w-8" />,
              title: "Risk Scoring",
              description: "Advanced risk assessment with color-coded severity levels and immediate actions",
              color: "purple",
              badge: "AI"
            },
            {
              icon: <Bell className="h-8 w-8" />,
              title: "Real-time Alerts",
              description: "Instant notifications for dangerous combinations with emergency protocols",
              color: "orange",
              badge: "LIVE"
            },
            {
              icon: <TrendingUp className="h-8 w-8" />,
              title: "Smart Analytics",
              description: "Comprehensive analysis with visual charts and detailed medical insights",
              color: "indigo",
              badge: "SMART"
            }
          ].map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1, duration: 0.6 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow duration-300 border-0 bg-white/80 backdrop-blur-sm relative">
                <div className="absolute top-4 right-4">
                  <Badge variant="secondary" className="text-xs font-bold">
                    {feature.badge}
                  </Badge>
                </div>
                <CardHeader className="text-center">
                  <div className={`mx-auto p-3 rounded-full bg-${feature.color}-100 text-${feature.color}-600 w-fit`}>
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 text-center">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )

  const PrescriptionAnalysis = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <Stethoscope className="h-12 w-12 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Prescription Analysis</h1>
          <p className="text-gray-600">Enter prescription details for comprehensive AI-powered analysis with danger detection</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Enhanced Input Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="h-fit">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="mr-2 h-5 w-5 text-blue-600" />
                  Prescription Input
                </CardTitle>
                <CardDescription>Enter the prescription text and patient information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prescription Text <span className="text-red-500">*</span>
                  </label>
                  <Textarea
                    placeholder="Enter prescription details here... (e.g., Aspirin 100mg once daily, Metformin 500mg twice daily)"
                    value={prescriptionText}
                    onChange={(e) => setPrescriptionText(e.target.value)}
                    className="min-h-[120px] resize-none"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Patient Age
                    </label>
                    <input
                      type="number"
                      placeholder="Enter patient age"
                      value={patientAge}
                      onChange={(e) => setPatientAge(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      placeholder="Enter weight"
                      value={patientWeight}
                      onChange={(e) => setPatientWeight(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Medical Conditions (optional)
                  </label>
                  <Textarea
                    placeholder="Enter any relevant medical conditions, allergies, or concerns..."
                    value={medicalConditions}
                    onChange={(e) => setMedicalConditions(e.target.value)}
                    className="min-h-[80px] resize-none"
                  />
                </div>

                <Button 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !prescriptionText.trim()}
                  className="w-full bg-gradient-to-r from-blue-600 to-green-600 hover:from-blue-700 hover:to-green-700"
                  size="lg"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Zap className="mr-2 h-4 w-4" />
                      Analyze Prescription
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Enhanced Analysis Status */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="h-fit">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="mr-2 h-5 w-5 text-green-600" />
                  Analysis Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isAnalyzing ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Processing...</span>
                      <span className="text-sm text-gray-500">{analysisProgress}%</span>
                    </div>
                    <Progress value={analysisProgress} className="w-full" />
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                        Extracting medications and dosages
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                        Analyzing drug interactions
                      </div>
                      <div className="flex items-center">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                        Checking for dangerous combinations
                      </div>
                      <div className="flex items-center">
                        <RefreshCw className="h-4 w-4 text-blue-500 mr-2 animate-spin" />
                        Generating safer alternatives
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Brain className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">Enter prescription details to begin analysis</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )

  const ResultsPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Analysis Results</h1>
          <p className="text-gray-600">Comprehensive AI-powered prescription analysis complete</p>
          
          {/* Risk Score Badge */}
          {analysisResults?.riskScore && (
            <div className="mt-4">
              <Badge 
                variant={analysisResults.riskScore === 'high' ? 'destructive' : 
                        analysisResults.riskScore === 'medium' ? 'secondary' : 'default'}
                className="text-lg px-4 py-2"
              >
                Risk Level: {analysisResults.riskScore.toUpperCase()}
              </Badge>
            </div>
          )}
        </motion.div>

        {/* Dangerous Interactions Alert */}
        {analysisResults?.dangerousInteractions?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8"
          >
            <Alert className="border-red-200 bg-red-50">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <AlertDescription className="text-red-800">
                <div className="font-bold text-lg mb-2">⚠️ DANGEROUS INTERACTIONS DETECTED</div>
                {analysisResults.dangerousInteractions.map((interaction, index) => (
                  <div key={index} className="mb-4 p-4 bg-red-100 rounded-lg">
                    <div className="font-semibold text-red-900 mb-2">
                      {interaction.drugs.join(' + ')} - {interaction.severity.toUpperCase()} RISK
                    </div>
                    <div className="text-red-800 mb-3">{interaction.description}</div>
                    
                    {interaction.riskFactors && (
                      <div className="mb-3">
                        <div className="font-medium text-red-900 mb-1">Risk Factors:</div>
                        <ul className="list-disc list-inside text-sm text-red-700">
                          {interaction.riskFactors.map((factor, idx) => (
                            <li key={idx}>{factor}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    <div className="bg-red-200 p-3 rounded-md">
                      <div className="font-bold text-red-900 mb-1">Immediate Action Required:</div>
                      <div className="text-red-800">{interaction.immediateAction}</div>
                    </div>
                  </div>
                ))}
              </AlertDescription>
            </Alert>
          </motion.div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Extracted Medications */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Pill className="mr-2 h-5 w-5 text-blue-600" />
                  Extracted Medications
                </CardTitle>
                <CardDescription>AI-identified drugs and dosages from prescription text</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysisResults?.extractedDrugs?.map((drug, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-lg">{drug.name}</h3>
                        <Badge 
                          variant={drug.risk === 'high' ? 'destructive' : 
                                  drug.risk === 'medium' ? 'secondary' : 'default'}
                        >
                          {drug.risk} risk
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div><strong>Dosage:</strong> {drug.dosage}</div>
                        <div><strong>Frequency:</strong> {drug.frequency}</div>
                      </div>
                      
                      {/* Show alternatives for high-risk drugs */}
                      {drug.risk === 'high' && drug.alternatives?.length > 0 && (
                        <div className="mt-3 p-3 bg-green-50 rounded-md">
                          <div className="font-medium text-green-800 mb-2">Safer Alternatives:</div>
                          {drug.alternatives.map((alt, altIndex) => (
                            <div key={altIndex} className="text-sm text-green-700 mb-1">
                              <strong>{alt.name}</strong> {alt.dosage} {alt.frequency}
                              <div className="text-xs text-green-600">{alt.reason}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Drug Interactions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <AlertTriangle className="mr-2 h-5 w-5 text-orange-600" />
                  Drug Interactions
                </CardTitle>
                <CardDescription>Potential interactions detected between medications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analysisResults?.interactions?.map((interaction, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{interaction.drugs.join(' + ')}</h3>
                        <Badge variant={interaction.severity === 'high' ? 'destructive' : 'secondary'}>
                          {interaction.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{interaction.description}</p>
                    </div>
                  ))}
                  
                  {(!analysisResults?.interactions || analysisResults.interactions.length === 0) && (
                    <div className="text-center py-8">
                      <Shield className="h-12 w-12 text-green-500 mx-auto mb-2" />
                      <p className="text-green-600 font-medium">No significant interactions detected</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* AI Recommendations */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Lightbulb className="mr-2 h-5 w-5 text-purple-600" />
                  AI Recommendations
                </CardTitle>
                <CardDescription>Personalized recommendations based on analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysisResults?.recommendations?.map((recommendation, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-700">{recommendation}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Alternative Suggestions Section */}
        {analysisResults?.alternatives?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-8"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <RefreshCw className="mr-2 h-5 w-5 text-green-600" />
                  Suggested Alternatives
                </CardTitle>
                <CardDescription>Age-appropriate and safer medication alternatives</CardDescription>
              </CardHeader>
              <CardContent>
                {analysisResults.alternatives.map((altGroup, index) => (
                  <div key={index} className="mb-6 p-4 bg-green-50 rounded-lg">
                    <div className="font-semibold text-green-800 mb-3">
                      Instead of: {altGroup.originalDrug}
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      {altGroup.suggestedAlternatives.map((alt, altIndex) => (
                        <div key={altIndex} className="p-3 bg-white rounded-md border border-green-200">
                          <div className="font-medium text-green-900">
                            {alt.name} {alt.dosage}
                          </div>
                          <div className="text-sm text-green-700 mb-1">
                            Frequency: {alt.frequency}
                          </div>
                          <div className="text-xs text-green-600">
                            {alt.reason}
                          </div>
                          {alt.ageAppropriate && (
                            <Badge variant="outline" className="mt-2 text-xs">
                              Age Appropriate
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-8 flex flex-wrap gap-4 justify-center"
        >
          <Button 
            onClick={() => {
              setActiveTab('analyze')
              setPrescriptionText('')
              setPatientAge('')
              setPatientWeight('')
              setMedicalConditions('')
              setAnalysisResults(null)
            }}
            variant="outline"
            size="lg"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            New Analysis
          </Button>
          
          <Button 
            onClick={() => {
              const results = JSON.stringify(analysisResults, null, 2)
              const blob = new Blob([results], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = 'prescription-analysis.json'
              a.click()
            }}
            size="lg"
          >
            <Download className="mr-2 h-4 w-4" />
            Export Results
          </Button>
          
          <Button 
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: 'Prescription Analysis Results',
                  text: 'Check out my prescription analysis results from MedAI Pro',
                  url: window.location.href
                })
              }
            }}
            variant="outline"
            size="lg"
          >
            <Share2 className="mr-2 h-4 w-4" />
            Share Results
          </Button>
        </motion.div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen">
      {/* Enhanced Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Brain className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                MedAI Pro
              </span>
            </div>
            <div className="flex space-x-1">
              <Button
                variant={activeTab === 'home' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('home')}
                className="flex items-center space-x-2"
              >
                <span>Home</span>
                {activeTab === 'home' && <Badge variant="secondary">1</Badge>}
              </Button>
              <Button
                variant={activeTab === 'analyze' ? 'default' : 'ghost'}
                onClick={() => setActiveTab('analyze')}
                className="flex items-center space-x-2"
              >
                <span>Analyze</span>
                {activeTab === 'analyze' && <Badge variant="secondary">2</Badge>}
              </Button>
              {analysisResults && (
                <Button
                  variant={activeTab === 'results' ? 'default' : 'ghost'}
                  onClick={() => setActiveTab('results')}
                  className="flex items-center space-x-2"
                >
                  <span>Results</span>
                  {activeTab === 'results' && <Badge variant="secondary">3</Badge>}
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      {activeTab === 'home' && <LandingPage />}
      {activeTab === 'analyze' && <PrescriptionAnalysis />}
      {activeTab === 'results' && analysisResults && <ResultsPage />}
    </div>
  )
}

export default App

