import { Link } from 'react-router-dom'

export default function Landing() {
  return (
    <section className="landing">
      <div className="landing-hero">
        <div className="landing-hero-text">
          <span className="landing-tag">CarEliteShare • Красноярск</span>
          <h1>
            Элитный каршеринг <br />
            <span>в твоём городе</span>
          </h1>
          <p>
            Премиальные автомобили, дрифт-тачки, удобное бронирование и честные цены.
            Забери машину и почувствуй драйв.
          </p>
          <div className="landing-buttons">
            <Link to="/cars" className="btn btn-primary">
              Смотреть автопарк →
            </Link>
            <Link to="/drift" className="btn btn-outline">
              🔥 Дрифт NEW
            </Link>
          </div>
        </div>
      </div>

      <div className="landing-map-section">
        <div className="landing-map-info">
          <h2>Наш филиал в Красноярске</h2>
          <p className="landing-address">
            📍 г. Красноярск, ул. Караульная, 37
          </p>
          <p className="muted">
            Заберите автомобиль прямо с парковки или оформите доставку.
            Работаем ежедневно с 09:00 до 23:00.
          </p>
          <div className="landing-contacts">
            <div>
              <span className="muted">Телефон</span>
              <b>+7 (391) 555-35-35</b>
            </div>
            <div>
              <span className="muted">Email</span>
              <b>hello@careliteshare.ru</b>
            </div>
          </div>
        </div>

        <div className="landing-map">
          <iframe
            title="Карта Красноярска — Караульная 37"
            src="https://www.openstreetmap.org/export/embed.html?bbox=92.866%2C56.040%2C92.884%2C56.050&layer=mapnik&marker=56.044984%2C92.874636"
          />
        </div>
      </div>

      <div className="landing-stats">
        <div className="landing-stat">
          <span className="landing-stat-num">15+</span>
          <span className="muted">премиальных автомобилей</span>
        </div>
        <div className="landing-stat">
          <span className="landing-stat-num">2 500+</span>
          <span className="muted">довольных клиентов</span>
        </div>
        <div className="landing-stat">
          <span className="landing-stat-num">24/7</span>
          <span className="muted">поддержка на связи</span>
        </div>
        <div className="landing-stat">
          <span className="landing-stat-num">4.9</span>
          <span class="muted">средний рейтинг</span>
        </div>
      </div>

      <div className="landing-about">
        <h2>Кто мы такие</h2>
        <p>
          <b>CarEliteShare</b> — это сервис элитного каршеринга в Красноярске.
          Мы собрали автопарк из спорткаров, премиальных седанов и внедорожников,
          чтобы каждая поездка была событием. А для настоящих фанатов адреналина
          у нас есть отдельный раздел <b>Дрифт NEW</b>.
        </p>
        <div className="landing-features">
          <div className="landing-feature">
            <span className="feature-icon">⚡</span>
            <h3>Быстрое бронирование</h3>
            <p className="muted">Выбирай даты в календаре и забирай машину за пару минут.</p>
          </div>
          <div className="landing-feature">
            <span className="feature-icon">🛡️</span>
            <h3>Полная страховка</h3>
            <p className="muted">Все автомобили застрахованы, а поддержка на связи 24/7.</p>
          </div>
          <div className="landing-feature">
            <span className="feature-icon">🔥</span>
            <h3>Дрифт-тачки</h3>
            <p className="muted">Отдельный раздел с машинами для дрифта и трек-дней.</p>
          </div>
        </div>
      </div>
    </section>
  )
}