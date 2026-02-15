-- ===================================
-- BOOKSHELF SOCIAL NETWORK - PostgreSQL Schema
-- Generated from schema.dbml
-- ===================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ===================================
-- LOOKUP / REFERENCE TABLES
-- ===================================

CREATE TABLE languages (
    language_id     SERIAL PRIMARY KEY,
    language_code   VARCHAR(5) UNIQUE NOT NULL,   -- ISO 639-1: en, ar, fr
    language_name   VARCHAR(50) NOT NULL
);

CREATE TABLE genres (
    genre_id    SERIAL PRIMARY KEY,
    genre_name  VARCHAR(50) UNIQUE NOT NULL,
    description TEXT
);

CREATE TABLE tags (
    tag_id      SERIAL PRIMARY KEY,
    tag_name    VARCHAR(100) UNIQUE NOT NULL,
    use_count   INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE friendship_statuses (
    status_id   SERIAL PRIMARY KEY,
    status_name VARCHAR(20) UNIQUE NOT NULL  -- pending, accepted, rejected
);

CREATE TABLE reading_statuses (
    status_id   SERIAL PRIMARY KEY,
    status_name VARCHAR(30) UNIQUE NOT NULL  -- read, currently_reading, want_to_read
);

CREATE TABLE moderation_actions (
    action_id   SERIAL PRIMARY KEY,
    action_name VARCHAR(30) UNIQUE NOT NULL,  -- approve, flag, hide, delete
    description TEXT
);

CREATE TABLE notification_types (
    type_id     SERIAL PRIMARY KEY,
    type_name   VARCHAR(50) UNIQUE NOT NULL
    -- friend_request, book_recommended, post_liked, comment_liked, friend_posted, friend_recommended_book
);

-- ===================================
-- USERS
-- ===================================

CREATE TABLE users (
    user_id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email               VARCHAR(255) UNIQUE NOT NULL,
    password_hash       VARCHAR(255) NOT NULL,
    name                VARCHAR(100) NOT NULL,
    about_me            TEXT,
    profile_picture_url VARCHAR(500),
    deleted_at          TIMESTAMP,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);

-- ===================================
-- USER AUTH METHODS (Google, 2FA)
-- ===================================

CREATE TABLE user_auth_methods (
    auth_method_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    auth_type           VARCHAR(20) NOT NULL,       -- email, google
    auth_identifier     VARCHAR(255),               -- Google ID, etc.
    two_factor_enabled  BOOLEAN DEFAULT FALSE,
    two_factor_secret   VARCHAR(255),
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(auth_type, auth_identifier)
);

CREATE INDEX idx_user_auth_methods_user_id ON user_auth_methods(user_id);

-- ===================================
-- USER PREFERENCES
-- ===================================

CREATE TABLE user_genres (
    user_id     UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    genre_id    INTEGER NOT NULL REFERENCES genres(genre_id) ON DELETE CASCADE,
    created_at  TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (user_id, genre_id)
);

CREATE TABLE user_preferred_languages (
    user_id     UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    language_id INTEGER NOT NULL REFERENCES languages(language_id),
    PRIMARY KEY (user_id, language_id)
);

-- ===================================
-- FRIENDSHIPS & SOCIAL
-- ===================================

CREATE TABLE friendship (
    friendship_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requester_id    UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    addressee_id    UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    status_id       INTEGER NOT NULL REFERENCES friendship_statuses(status_id),
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP,
    UNIQUE(requester_id, addressee_id)
);

CREATE INDEX idx_friendship_requester_status ON friendship(requester_id, status_id);
CREATE INDEX idx_friendship_addressee_status ON friendship(addressee_id, status_id);

CREATE TABLE user_blocks (
    block_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    blocker_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    blocked_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    reason          TEXT,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(blocker_user_id, blocked_user_id)
);

CREATE INDEX idx_user_blocks_blocked ON user_blocks(blocked_user_id);

-- ===================================
-- BOOKS
-- ===================================

CREATE TABLE books (
    book_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title           VARCHAR(500) NOT NULL,
    author_name     VARCHAR(255) NOT NULL,
    description     TEXT,
    isbn            VARCHAR(20) UNIQUE,
    page_count      INTEGER,
    publish_date    DATE,
    cover_image_url VARCHAR(500),
    language_id     INTEGER REFERENCES languages(language_id),
    total_readers   INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP
);

CREATE INDEX idx_books_title ON books(title);
CREATE INDEX idx_books_author ON books(author_name);
CREATE INDEX idx_books_isbn ON books(isbn);

CREATE TABLE book_genres (
    book_id     UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    genre_id    INTEGER NOT NULL REFERENCES genres(genre_id) ON DELETE CASCADE,
    PRIMARY KEY (book_id, genre_id)
);

CREATE TABLE book_tags (
    book_id UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    tag_id  INTEGER NOT NULL REFERENCES tags(tag_id) ON DELETE CASCADE,
    PRIMARY KEY (book_id, tag_id)
);

-- ===================================
-- USER BOOK INTERACTIONS
-- ===================================

CREATE TABLE user_books (
    user_book_id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    book_id                 UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    status_id               INTEGER NOT NULL REFERENCES reading_statuses(status_id),
    rating                  SMALLINT CHECK (rating >= 1 AND rating <= 5),
    note                    TEXT,       -- doubles as the user review on Book Page
    is_public               BOOLEAN NOT NULL DEFAULT TRUE,
    recommended_by_user_id  UUID REFERENCES users(user_id) ON DELETE SET NULL,
    added_at                TIMESTAMP NOT NULL DEFAULT NOW(),
    read_at                 TIMESTAMP, -- when status changed to 'read'
    updated_at              TIMESTAMP,
    UNIQUE(user_id, book_id)
);

CREATE INDEX idx_user_books_user ON user_books(user_id);
CREATE INDEX idx_user_books_book ON user_books(book_id);
CREATE INDEX idx_user_books_status ON user_books(status_id);
CREATE INDEX idx_user_books_rating ON user_books(rating);
CREATE INDEX idx_user_books_user_status ON user_books(user_id, status_id);
CREATE INDEX idx_user_books_user_rating ON user_books(user_id, rating);

-- Profile shelves are derived from rating:
--   Most Liked:    rating IN (4, 5)
--   In Between:    rating = 3
--   Least Liked:   rating IN (1, 2)

CREATE TABLE reading_goals (
    goal_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    year            INTEGER NOT NULL,
    target_books    INTEGER NOT NULL,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP,
    UNIQUE(user_id, year)
);

-- ===================================
-- USER SESSIONS & STREAKS
-- ===================================

CREATE TABLE user_sessions (
    session_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    session_token   VARCHAR(500) UNIQUE NOT NULL,
    ip_address      VARCHAR(45),
    user_agent      TEXT,
    expires_at      TIMESTAMP NOT NULL,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_sessions_user ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX idx_user_sessions_expires ON user_sessions(expires_at);

CREATE TABLE user_streaks (
    streak_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID UNIQUE NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    current_streak  INTEGER NOT NULL DEFAULT 0,
    longest_streak  INTEGER NOT NULL DEFAULT 0,
    last_active_date DATE NOT NULL,
    updated_at      TIMESTAMP
);

-- ===================================
-- CUSTOM SHELVES
-- ===================================

CREATE TABLE shelves (
    shelf_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    name        VARCHAR(100) NOT NULL,
    is_public   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, name)
);

CREATE INDEX idx_shelves_user ON shelves(user_id);

CREATE TABLE shelf_books (
    shelf_id    UUID NOT NULL REFERENCES shelves(shelf_id) ON DELETE CASCADE,
    book_id     UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    added_at    TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (shelf_id, book_id)
);

-- ===================================
-- COMMUNITY - POSTS
-- ===================================

CREATE TABLE posts (
    post_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    book_id         UUID NOT NULL REFERENCES books(book_id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    content         TEXT NOT NULL,
    is_moderated    BOOLEAN NOT NULL DEFAULT FALSE,
    is_deleted      BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP
);

CREATE INDEX idx_posts_user ON posts(user_id);
CREATE INDEX idx_posts_book ON posts(book_id);
CREATE INDEX idx_posts_created ON posts(created_at);
CREATE INDEX idx_posts_active ON posts(is_deleted, created_at);

CREATE TABLE post_tags (
    post_id UUID NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
    tag_id  INTEGER NOT NULL REFERENCES tags(tag_id) ON DELETE CASCADE,
    PRIMARY KEY (post_id, tag_id)
);

CREATE INDEX idx_post_tags_tag ON post_tags(tag_id);

CREATE TABLE post_likes (
    post_id     UUID NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    is_like     BOOLEAN NOT NULL,   -- true = like, false = dislike
    created_at  TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (post_id, user_id)
);

CREATE INDEX idx_post_likes_user ON post_likes(user_id);

-- ===================================
-- COMMUNITY - COMMENTS (with threading)
-- ===================================

CREATE TABLE comments (
    comment_id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id             UUID NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
    user_id             UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    parent_comment_id   UUID REFERENCES comments(comment_id) ON DELETE CASCADE,
    content             TEXT NOT NULL,
    depth_level         SMALLINT NOT NULL DEFAULT 0 CHECK (depth_level >= 0 AND depth_level <= 5),
    is_moderated        BOOLEAN NOT NULL DEFAULT FALSE,
    is_deleted          BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    edited_at           TIMESTAMP
);

CREATE INDEX idx_comments_post ON comments(post_id);
CREATE INDEX idx_comments_user ON comments(user_id);
CREATE INDEX idx_comments_parent ON comments(parent_comment_id);
CREATE INDEX idx_comments_post_parent ON comments(post_id, parent_comment_id);
CREATE INDEX idx_comments_active ON comments(is_deleted, created_at);

CREATE TABLE comment_likes (
    comment_id  UUID NOT NULL REFERENCES comments(comment_id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    is_like     BOOLEAN NOT NULL,   -- true = like, false = dislike
    created_at  TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (comment_id, user_id)
);

CREATE INDEX idx_comment_likes_user ON comment_likes(user_id);

-- ===================================
-- MODERATION (AI Sentiment + Toxicity)
-- ===================================

CREATE TABLE post_moderation (
    moderation_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id         UUID UNIQUE NOT NULL REFERENCES posts(post_id) ON DELETE CASCADE,
    sentiment_score NUMERIC(4,3),      -- -1.000 to 1.000
    sentiment_label VARCHAR(10),       -- positive, neutral, negative
    toxicity_score  NUMERIC(4,3),      -- 0.000 to 1.000
    flagged_keywords TEXT,
    action_id       INTEGER NOT NULL REFERENCES moderation_actions(action_id),
    created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_post_mod_toxicity ON post_moderation(toxicity_score);
CREATE INDEX idx_post_mod_action ON post_moderation(action_id);

CREATE TABLE comment_moderation (
    moderation_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    comment_id      UUID UNIQUE NOT NULL REFERENCES comments(comment_id) ON DELETE CASCADE,
    sentiment_score NUMERIC(4,3),
    sentiment_label VARCHAR(10),
    toxicity_score  NUMERIC(4,3),
    flagged_keywords TEXT,
    action_id       INTEGER NOT NULL REFERENCES moderation_actions(action_id),
    created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_comment_mod_toxicity ON comment_moderation(toxicity_score);
CREATE INDEX idx_comment_mod_action ON comment_moderation(action_id);

-- ===================================
-- USER REPORTS
-- ===================================

CREATE TABLE user_reports (
    report_id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_user_id    UUID NOT NULL REFERENCES users(user_id) ON DELETE SET NULL,
    reported_user_id    UUID REFERENCES users(user_id) ON DELETE SET NULL,
    reported_post_id    UUID REFERENCES posts(post_id) ON DELETE SET NULL,
    reported_comment_id UUID REFERENCES comments(comment_id) ON DELETE SET NULL,
    reason              TEXT NOT NULL,
    status              VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending, reviewed, resolved, dismissed
    admin_notes         TEXT,
    is_actionable       BOOLEAN,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    resolved_at         TIMESTAMP
);

CREATE INDEX idx_reports_reporter ON user_reports(reporter_user_id);
CREATE INDEX idx_reports_reported_user ON user_reports(reported_user_id);
CREATE INDEX idx_reports_status ON user_reports(status);

-- ===================================
-- NOTIFICATIONS
-- ===================================

CREATE TABLE notifications (
    notification_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    actor_user_id   UUID REFERENCES users(user_id) ON DELETE SET NULL,
    type_id         INTEGER NOT NULL REFERENCES notification_types(type_id),
    reference_id    UUID,           -- polymorphic: ID of post, comment, book, friendship
    reference_type  VARCHAR(20),    -- post, comment, book, friendship
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_created ON notifications(created_at);

-- ===================================
-- ACTIVITY FEED
-- ===================================

CREATE TABLE activity_feed (
    activity_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    activity_type   VARCHAR(30) NOT NULL, -- added_book, rated_book, posted, completed_book, started_book
    reference_id    UUID,
    reference_type  VARCHAR(20),    -- book, post, user_book
    is_public       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_activity_user ON activity_feed(user_id);
CREATE INDEX idx_activity_type ON activity_feed(activity_type);
CREATE INDEX idx_activity_created ON activity_feed(created_at);
CREATE INDEX idx_activity_public ON activity_feed(is_public, created_at);

-- ===================================
-- SEED DATA
-- ===================================

-- Languages
INSERT INTO languages (language_code, language_name) VALUES
    ('en', 'English'),
    ('ar', 'العربية'),
    ('fr', 'Français');

-- Friendship statuses
INSERT INTO friendship_statuses (status_name) VALUES
    ('pending'),
    ('accepted'),
    ('rejected');

-- Reading statuses
INSERT INTO reading_statuses (status_name) VALUES
    ('read'),
    ('currently_reading'),
    ('want_to_read');

-- Moderation actions
INSERT INTO moderation_actions (action_name, description) VALUES
    ('approve', 'Content approved by AI moderation'),
    ('flag', 'Content flagged for manual review'),
    ('hide', 'Content hidden from public view'),
    ('delete', 'Content permanently removed');

-- Notification types
INSERT INTO notification_types (type_name) VALUES
    ('friend_request'),
    ('friend_accepted'),
    ('book_recommended'),
    ('post_liked'),
    ('post_disliked'),
    ('comment_liked'),
    ('comment_disliked'),
    ('friend_posted'),
    ('friend_recommended_book'),
    ('comment_on_post');

-- Sample genres
INSERT INTO genres (genre_name) VALUES
    ('Fiction'),
    ('Non-Fiction'),
    ('Science Fiction'),
    ('Fantasy'),
    ('Mystery'),
    ('Thriller'),
    ('Romance'),
    ('Horror'),
    ('Biography'),
    ('History'),
    ('Self-Help'),
    ('Poetry'),
    ('Philosophy'),
    ('Science'),
    ('Technology'),
    ('Business'),
    ('Psychology'),
    ('Art'),
    ('Travel'),
    ('Cooking');
