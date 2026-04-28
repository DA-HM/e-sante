import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Heart, 
  Users, 
  Calendar, 
  Shield, 
  Smartphone, 
  Activity,
  FileText,
  Clock,
  MapPin,
  ChevronRight
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Heart className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold text-gray-900">E-Santé Niger</span>
          </div>
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="#features" className="text-gray-600 hover:text-primary transition-colors">
              Fonctionnalités
            </Link>
            <Link href="#about" className="text-gray-600 hover:text-primary transition-colors">
              À propos
            </Link>
            <Link href="#contact" className="text-gray-600 hover:text-primary transition-colors">
              Contact
            </Link>
          </nav>
          <div className="flex items-center space-x-4">
            <Link href="/auth/login">
              <Button variant="outline">Connexion</Button>
            </Link>
            <Link href="/auth/register">
              <Button>Inscription</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Plateforme de Gestion
            <span className="text-primary"> Centralisée</span>
            <br />
            des Dossiers Médicaux
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Optimisez la continuité des soins avec une solution numérique complète, 
            sécurisée et accessible pour tous les acteurs de la santé au Niger.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register">
              <Button size="lg" className="text-lg px-8 py-3">
                Commencer maintenant
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="text-lg px-8 py-3">
                En savoir plus
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Fonctionnalités Clés
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Une solution complète adaptée aux besoins du système de santé nigérien
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <FileText className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Dossiers Médicaux</CardTitle>
                <CardDescription>
                  Gestion centralisée et sécurisée des dossiers patients avec accès instantané
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Historique médical complet</li>
                  <li>• Antécédents et allergies</li>
                  <li>• Documents médicaux numérisés</li>
                  <li>• Export PDF sécurisé</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <Calendar className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Rendez-vous</CardTitle>
                <CardDescription>
                  Prise de rendez-vous en ligne avec rappels automatiques
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Calendrier interactif</li>
                  <li>• Rappels SMS/Email</li>
                  <li>• Gestion des conflits</li>
                  <li>• Téléconsultations</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <Shield className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Cartes NFC</CardTitle>
                <CardDescription>
                  Accès rapide aux informations médicales d'urgence via NFC
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Identification instantanée</li>
                  <li>• Données d'urgence accessibles</li>
                  <li>• Sécurisation avancée</li>
                  <li>• Gestion perte/vol</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <Smartphone className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Application Mobile</CardTitle>
                <CardDescription>
                  Application mobile pour les patients iOS et Android
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Consultation dossier</li>
                  <li>• Prise de rendez-vous</li>
                  <li>• Rappels traitements</li>
                  <li>• Notifications push</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <Activity className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Analytics</CardTitle>
                <CardDescription>
                  Tableau de bord pour les autorités sanitaires
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Tendances épidémiologiques</li>
                  <li>• Statistiques en temps réel</li>
                  <li>• Rapports personnalisés</li>
                  <li>• Export de données</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <Users className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Multi-rôles</CardTitle>
                <CardDescription>
                  Interface adaptée pour tous les professionnels de santé
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Médecins et spécialistes</li>
                  <li>• Pharmaciens</li>
                  <li>• Laborantins</li>
                  <li>• Administrateurs</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-primary text-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">99.9%</div>
              <div className="text-primary-foreground/80">Disponibilité</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">&lt;500ms</div>
              <div className="text-primary-foreground/80">Temps de réponse</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">256-bit</div>
              <div className="text-primary-foreground/80">Chiffrement AES</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-primary-foreground/80">Support technique</div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8 text-center">
              À Propos d'E-Santé Niger
            </h2>
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-lg text-gray-600 mb-6">
                  E-Santé Niger est une plateforme innovante conçue pour transformer 
                  la gestion des dossiers médicaux au Niger. Notre solution répond aux 
                  défis structurels du système de santé local en offrant une 
                  numérisation complète et sécurisée des informations médicales.
                </p>
                <p className="text-lg text-gray-600 mb-6">
                  Développée dans le cadre du projet de mémoire de 4ème année en 
                  informatique de l'Université Islamique au Niger, cette plateforme 
                  combine les meilleures pratiques technologiques avec une compréhension 
                  profonde des besoins locaux.
                </p>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <MapPin className="h-4 w-4" />
                  <span>Niamey, Niger</span>
                  <Clock className="h-4 w-4 ml-4" />
                  <span>2024-2025</span>
                </div>
              </div>
              <div className="bg-white p-8 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold mb-4">Notre Mission</h3>
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <Heart className="h-5 w-5 text-primary mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-600">
                      Améliorer la continuité des soins par la centralisation des informations
                    </span>
                  </li>
                  <li className="flex items-start">
                    <Shield className="h-5 w-5 text-primary mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-600">
                      Garantir la sécurité et la confidentialité des données médicales
                    </span>
                  </li>
                  <li className="flex items-start">
                    <Users className="h-5 w-5 text-primary mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-600">
                      Faciliter l'accès aux soins pour tous les citoyens nigériens
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Prêt à Révolutionner la Gestion de la Santé ?
          </h2>
          <p className="text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Rejoignez-nous dans cette transformation numérique du système de santé nigérien
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register">
              <Button size="lg" variant="secondary" className="text-lg px-8 py-3">
                Créer un compte
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline" className="text-lg px-8 py-3 border-white text-white hover:bg-white hover:text-primary">
                Se connecter
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Heart className="h-6 w-6" />
                <span className="text-lg font-bold">E-Santé Niger</span>
              </div>
              <p className="text-gray-400 text-sm">
                Plateforme de gestion centralisée des dossiers médicaux pour optimiser la continuité des soins.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Produit</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="#features" className="hover:text-white transition-colors">Fonctionnalités</Link></li>
                <li><Link href="#about" className="hover:text-white transition-colors">À propos</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition-colors">Tarifs</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="/help" className="hover:text-white transition-colors">Aide</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors">Confidentialité</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Légal</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link href="/terms" className="hover:text-white transition-colors">Conditions d'utilisation</Link></li>
                <li><Link href="/gdpr" className="hover:text-white transition-colors">RGPD</Link></li>
                <li><Link href="/security" className="hover:text-white transition-colors">Sécurité</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2025 E-Santé Niger. Tous droits réservés. Université Islamique au Niger.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
