import { Button, Container, Badge } from "../ui";
import heroImage from "../../assets/images/hero/hero.png";

function Hero() {
  return (
    <section className="bg-gradient-to-br from-blue-50 via-white to-cyan-50 py-24">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left */}
          <div>

            <Badge>🌍 Smart Family Travel</Badge>

            <h1 className="mt-6 text-5xl md:text-6xl font-extrabold leading-tight">
              Plan Every
              <br />
              Journey
              <span className="text-blue-600"> Together</span>
            </h1>

            <p className="mt-6 text-lg text-gray-600 leading-8">
              TravelSync helps families organize trips, manage budgets,
              discover nearby attractions, save memories, and enjoy
              stress-free travel—all in one platform.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-10">
              <Button size="lg">
                Start Planning
              </Button>

              <Button
                variant="secondary"
                size="lg"
              >
                Explore Trips
              </Button>
            </div>

            {/* Stats */}

            <div className="grid grid-cols-3 gap-6 mt-16">

              <div>
                <h2 className="text-3xl font-bold text-blue-600">
                  10K+
                </h2>

                <p className="text-gray-500">
                  Trips Planned
                </p>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-blue-600">
                  500+
                </h2>

                <p className="text-gray-500">
                  Destinations
                </p>
              </div>

              <div>
                <h2 className="text-3xl font-bold text-blue-600">
                  95%
                </h2>

                <p className="text-gray-500">
                  Happy Families
                </p>
              </div>

            </div>

          </div>

          {/* Right */}

          <div className="flex justify-center">
   <img
  src={heroImage}
  alt="TravelSync Hero"
  className="w-full max-w-xl"
 />
          </div>

        </div>
      </Container>
    </section>
  );
}

export default Hero;