import { Feed } from '@/components/Feed';

export default function Home() {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center text-center py-12">
        <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-6">
          Welcome to <span className="bg-gradient-to-r from-pink-500 to-rose-600 bg-clip-text text-transparent">BeautyNest</span>
        </h1>
        
        <p className="text-xl text-gray-600 mb-8 max-w-2xl">
          Discover and share your favorite beauty products and makeup reviews with a community passionate about self-care and beauty.
        </p>

        <div className="flex flex-col sm:flex-row gap-4">
          <a
            href="/signup"
            className="px-8 py-3 bg-gradient-to-r from-pink-500 to-rose-600 text-white font-semibold rounded-lg hover:from-pink-600 hover:to-rose-700 transition-all duration-200"
          >
            Get Started
          </a>
          <a
            href="/login"
            className="px-8 py-3 border-2 border-gray-300 text-gray-900 font-semibold rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-all duration-200"
          >
            Login
          </a>
        </div>

        <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-8 w-full max-w-3xl">
          <div className="p-6 bg-white rounded-lg border border-gray-200">
            <div className="text-3xl mb-2">💄</div>
            <h3 className="font-semibold text-gray-900 mb-2">Share Reviews</h3>
            <p className="text-gray-600 text-sm">Post honest reviews of your favorite beauty products</p>
          </div>
          
          <div className="p-6 bg-white rounded-lg border border-gray-200">
            <div className="text-3xl mb-2">🌟</div>
            <h3 className="font-semibold text-gray-900 mb-2">Discover Trends</h3>
            <p className="text-gray-600 text-sm">Find trending beauty products loved by the community</p>
          </div>
          
          <div className="p-6 bg-white rounded-lg border border-gray-200">
            <div className="text-3xl mb-2">👥</div>
            <h3 className="font-semibold text-gray-900 mb-2">Connect</h3>
            <p className="text-gray-600 text-sm">Join a community of beauty enthusiasts and experts</p>
          </div>
        </div>
      </div>

      {/* Feed Section */}
      <Feed />
    </div>
  );
}
