-- ============================================================
-- Meeple Café - PostgreSQL Schema & Seed Data
-- Database: meeplecafe_db
-- Run: psql -U postgres -d meeplecafe_db -f schema.sql
-- ============================================================

-- ── MENU ITEMS ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS menu_items (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(120)  NOT NULL,
  category    VARCHAR(50)   NOT NULL,  -- small-plates | sandwiches | hot-brew | cold-brew | desserts
  price       VARCHAR(20)   NOT NULL,
  description TEXT          NOT NULL,
  tag         VARCHAR(20)   NOT NULL CHECK (tag IN ('veg','non-veg')),
  image_url   TEXT          NOT NULL,
  created_at  TIMESTAMPTZ   DEFAULT NOW()
);

-- ── BOARD GAMES ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS board_games (
  id          VARCHAR(10)   PRIMARY KEY,
  name        VARCHAR(120)  NOT NULL,
  category    VARCHAR(40)   NOT NULL,  -- strategy | cooperative | party | family
  players     VARCHAR(30)   NOT NULL,
  play_time   VARCHAR(30)   NOT NULL,
  level       VARCHAR(20)   NOT NULL CHECK (level IN ('Easy','Medium','Hard')),
  description TEXT          NOT NULL,
  image_url   TEXT          NOT NULL,
  status      VARCHAR(20)   NOT NULL DEFAULT 'available' CHECK (status IN ('available','playing')),
  created_at  TIMESTAMPTZ   DEFAULT NOW()
);

-- ── BOOKINGS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
  id              SERIAL PRIMARY KEY,
  reservation_id  VARCHAR(20)  NOT NULL UNIQUE,
  customer_name   VARCHAR(100) NOT NULL,
  customer_phone  VARCHAR(20)  NOT NULL,
  customer_email  VARCHAR(150) NOT NULL,
  booking_date    DATE         NOT NULL,
  booking_time    VARCHAR(20)  NOT NULL,
  player_count    INT          NOT NULL,
  notes           TEXT,
  status          VARCHAR(20)  NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','cancelled')),
  created_at      TIMESTAMPTZ  DEFAULT NOW()
);

-- ============================================================
-- SEED - Menu Items
-- Images: royalty-free food photos from Unsplash
-- ============================================================
TRUNCATE menu_items RESTART IDENTITY CASCADE;

INSERT INTO menu_items (name, category, price, description, tag, image_url) VALUES

-- ── SMALL PLATES ──
('Sea Salt Classic Fries',        'small-plates', 'Rs.129', 'Golden fries finished with sea salt.',                                                                   'veg',     'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&q=80'),
('Peri Peri Spiced Fries',        'small-plates', 'Rs.149', 'Crispy fries dusted with peri peri spice.',                                                             'veg',     'https://images.unsplash.com/photo-1639024471283-03518883512d?w=400&q=80'),
('Cajun Sweet Potato Batons',     'small-plates', 'Rs.169', 'Sweet potato batons seasoned with smoky Cajun spice.',                                                  'veg',     'https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=400&q=80'),
('Artisan Bruschetta Trio',       'small-plates', 'Rs.179', 'Toasted baguette topped with three gourmet flavours.',                                                  'veg',     'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=400&q=80'),
('Peri Peri Paneer Bites',        'small-plates', 'Rs.249', 'Crispy paneer cubes tossed in a fiery peri peri glaze.',                                               'veg',     'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80'),
('Jalapeño Cheese Poppers',       'small-plates', 'Rs.219', 'Crispy jalapeños stuffed with cheese.',                                                                 'veg',     'https://images.unsplash.com/photo-1608039858788-667850f129f4?w=400&q=80'),
('Grand Cheesy Nachos',           'small-plates', 'Rs.179', 'Nachos layered with cheese sauce, salsa & toppings.',                                                   'veg',     'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=400&q=80'),
('Korean Gochujang Cauliflower',  'small-plates', 'Rs.179', 'Crispy cauliflower tossed in sweet-spicy gochujang glaze.',                                             'veg',     'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=400&q=80'),
('Hot Chicken Wings',             'small-plates', 'Rs.239', 'Juicy wings tossed in your choice of sauce - Jamaican, Nashville or Barbecue.',                        'non-veg', 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=400&q=80'),
('Korean Chicken Tenders',        'small-plates', 'Rs.249', 'Crunchy chicken strips glazed in Korean-style sauce.',                                                  'non-veg', 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400&q=80'),
('Crunchy Chicken Loaded Fries',  'small-plates', 'Rs.279', 'Loaded fries topped with crispy chicken & cheese sauce.',                                               'non-veg', 'https://images.unsplash.com/photo-1585109649139-366815a0d713?w=400&q=80'),

-- ── ARTISAN SANDWICHES & WRAPS ──
('Classic Garden Toastie',        'sandwiches', 'Rs.149', 'Grilled sandwich layered with seasonal garden vegetables.',                                               'veg',     'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&q=80'),
('Grilled Vegetable Pesto Panini','sandwiches', 'Rs.229', 'Rustic panini with grilled vegetables and basil pesto.',                                                  'veg',     'https://images.unsplash.com/photo-1619096252214-ef06c45683e3?w=400&q=80'),
('Cheese Corn Paneer Melt',       'sandwiches', 'Rs.229', 'Golden grilled delight packed with paneer, sweet corn & cheese.',                                        'veg',     'https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&q=80'),
('Paneer Tikka Wrap',             'sandwiches', 'Rs.229', 'Charred paneer tikka with crunchy vegetables & creamy dressing.',                                        'veg',     'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&q=80'),
('Grilled Chicken Pesto Panini',  'sandwiches', 'Rs.249', 'Herb marinated chicken with basil pesto in a pressed panini.',                                           'non-veg', 'https://images.unsplash.com/photo-1528736235302-52922df5c122?w=400&q=80'),
('Chettinad Pulled Chicken Wrap', 'sandwiches', 'Rs.249', 'Tender pulled chicken cooked in aromatic Chettinad spices, wrapped with fresh greens & herbed yogurt.', 'non-veg', 'https://images.unsplash.com/photo-1561043433-aaf687c4cf04?w=400&q=80'),
('Crispy Fried Chicken Wrap',     'sandwiches', 'Rs.229', 'Golden fried chicken with fresh greens and signature sauce.',                                            'non-veg', 'https://images.unsplash.com/photo-1553909489-cd47e0907980?w=400&q=80'),

-- ── BEVERAGES - HOT ──
('Espresso',         'hot-brew', 'Rs.99',  'Classic single or double shot of rich, bold espresso.',                                        'veg', 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=400&q=80'),
('Cappuccino',       'hot-brew', 'Rs.129', 'Perfectly balanced espresso with steamed milk and a thick foam crown.',                        'veg', 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=400&q=80'),
('Café Latte',       'hot-brew', 'Rs.139', 'Smooth espresso blended with silky steamed milk.',                                            'veg', 'https://images.unsplash.com/photo-1561047029-3000c68339ca?w=400&q=80'),
('Filter Coffee',    'hot-brew', 'Rs.89',  'Traditional South Indian filter coffee - bold, frothy and comforting.',                       'veg', 'https://images.unsplash.com/photo-1559496417-e7f25cb247f3?w=400&q=80'),
('Masala Chai',      'hot-brew', 'Rs.79',  'Aromatic spiced tea brewed with ginger, cardamom and cinnamon.',                             'veg', 'https://images.unsplash.com/photo-1567922045116-2a00fae2ed03?w=400&q=80'),

-- ── BEVERAGES - COLD ──
('Cold Coffee',              'cold-brew', 'Rs.149', 'Chilled espresso shaken with milk and sweetness over ice.',                          'veg', 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&q=80'),
('Iced Matcha Latte',        'cold-brew', 'Rs.169', 'Premium ceremonial matcha whisked with cold oat milk over ice.',                     'veg', 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400&q=80'),
('Strawberry Basil Lemonade','cold-brew', 'Rs.149', 'Fresh lemonade with muddled strawberries and a hint of basil.',                     'veg', 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=400&q=80'),
('Virgin Mojito',            'cold-brew', 'Rs.129', 'Mint, lime, soda - the classic refresher.',                                         'veg', 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&q=80'),

-- ── DESSERTS ──
('Warm Chocolate Brownie', 'desserts', 'Rs.149', 'Fudgy dark chocolate brownie served warm with a scoop of vanilla ice cream.',          'veg', 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&q=80'),
('Belgian Waffle',         'desserts', 'Rs.169', 'Crispy-edged waffle topped with fresh fruit, whipped cream and maple syrup.',          'veg', 'https://images.unsplash.com/photo-1568051243858-533a607809a5?w=400&q=80'),
('Mango Panna Cotta',      'desserts', 'Rs.159', 'Silky Italian panna cotta set with alphonso mango purée.',                            'veg', 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&q=80'),
('New York Cheesecake',    'desserts', 'Rs.179', 'Classic baked cheesecake with a buttery graham cracker crust and berry compote.',     'veg', 'https://images.unsplash.com/photo-1524351199678-941a58a3df50?w=400&q=80');

-- ============================================================
-- SEED - Board Games
-- Images: real board game cover shots from BGG / Unsplash
-- ============================================================
TRUNCATE board_games CASCADE;

INSERT INTO board_games (id, name, category, players, play_time, level, description, image_url, status) VALUES
('g1', 'Settlers of Catan',  'strategy',    '3-4 Players', '60-90 min', 'Medium', 'Collect resources and trade with competitors to build settlements, roads, and cities across the island of Catan.',                                                                'https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=400&q=80', 'available'),
('g2', 'Pandemic',           'cooperative', '2-4 Players', '45 min',    'Medium', 'Work together as a specialist team to contain global outbreaks and discover cures for four deadly viruses.',                                                                      'https://images.unsplash.com/photo-1585504198199-20277593b94f?w=400&q=80', 'playing'),
('g3', 'Codenames',          'party',       '2-8 Players', '15 min',    'Easy',   'A fun word association game where spymasters give one-word clues to help their team locate secret agents.',                                                                        'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=400&q=80', 'available'),
('g4', 'Ticket to Ride',     'family',      '2-5 Players', '30-60 min', 'Easy',   'Collect train cards and claim railway tracks connecting major North American cities in a race to build the longest route.',                                                       'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=400&q=80', 'available'),
('g5', 'Carcassonne',        'strategy',    '2-5 Players', '35 min',    'Easy',   'Build medieval landscapes tile-by-tile, placing knights, thieves, monks, and farmers to claim points.',                                                                           'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=400&q=80', 'playing'),
('g6', '7 Wonders',          'strategy',    '2-7 Players', '30 min',    'Medium', 'Lead one of the seven great cities of the ancient world. Draft cards to construct military forces, science hubs, and architectural marvels.',                                    'https://images.unsplash.com/photo-1632501641765-e568d28b0015?w=400&q=80', 'available'),
('g7', 'Exploding Kittens',  'party',       '2-5 Players', '15 min',    'Easy',   'A kitty-powered, Russian roulette-style card game. Defuse exploding kittens using laser pointers, belly rubs, and catnip.',                                                      'https://images.unsplash.com/photo-1553481187-be93c21490a9?w=400&q=80', 'available');