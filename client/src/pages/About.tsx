import { Heart, Users, Award, Leaf } from 'lucide-react';

const About = () => {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-500 to-primary-700 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">About SweetPawz</h1>
          <p className="text-xl text-primary-100 max-w-3xl mx-auto">
            Your trusted partner in finding the perfect hamster companion and all the supplies you need
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
            <div className="prose prose-lg text-gray-700 space-y-4">
              <p>
                SweetPawz was founded with a simple mission: to provide families and individuals with 
                healthy, happy hamsters and the highest quality supplies to care for them. What started 
                as a small breeding operation has grown into a trusted name in the hamster community.
                We are committed to providing the best care and quality for every hamster.
              </p>
              <p>
                We believe that every hamster deserves a loving home, and every owner deserves a 
                healthy, well-socialized pet. That's why we go above and beyond in our breeding 
                practices, ensuring each hamster is handled with care, socialized from an early age, 
                and health-checked before going to their new home.
              </p>
              <p>
                Our commitment extends beyond just selling hamsters. We carefully curate our supply 
                selection, offering only products we would use ourselves. From premium food mixes to safe, 
                engaging toys, every item in our store is chosen with your hamster's wellbeing in mind.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="text-primary-600" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Compassion</h3>
              <p className="text-gray-600">
                Every hamster is treated with love, respect, and the highest standards of care.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="text-primary-600" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Community</h3>
              <p className="text-gray-600">
                We're here to support you throughout your hamster's life with advice and resources.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="text-primary-600" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Quality</h3>
              <p className="text-gray-600">
                Only the best hamsters and supplies make it to our store. Quality is non-negotiable.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Leaf className="text-primary-600" size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Sustainability</h3>
              <p className="text-gray-600">
                We're committed to ethical breeding and environmentally responsible practices.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Why Choose SweetPawz?</h2>
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="card p-6">
              <h3 className="text-xl font-bold mb-3">Health Guarantee</h3>
              <p className="text-gray-600">
                All our hamsters come with a health guarantee. We ensure they're healthy, 
                well-socialized, and ready for their new home.
              </p>
            </div>

            <div className="card p-6">
              <h3 className="text-xl font-bold mb-3">Expert Care</h3>
              <p className="text-gray-600">
                Our team has years of experience in hamster care and breeding. We're always 
                here to answer your questions and provide guidance.
              </p>
            </div>

            <div className="card p-6">
              <h3 className="text-xl font-bold mb-3">Quality Supplies</h3>
              <p className="text-gray-600">
                Every product in our store is carefully selected for quality, safety, and 
                your hamster's wellbeing.
              </p>
            </div>

            <div className="card p-6">
              <h3 className="text-xl font-bold mb-3">Ongoing Support</h3>
              <p className="text-gray-600">
                We don't just sell you a hamster and say goodbye. We're here for the long 
                haul, providing support and resources throughout your journey together.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;

