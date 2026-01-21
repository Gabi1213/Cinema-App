-- 1. Add the column
ALTER TABLE person
    ADD COLUMN user_id BIGINT;

-- 2. Add the Foreign Key Constraint
ALTER TABLE person
    ADD CONSTRAINT fk_person_users
        FOREIGN KEY (user_id) REFERENCES users(id);

-- 3. (Optional) Make it Unique since it is a One-to-One relationship
ALTER TABLE person
    ADD CONSTRAINT uc_person_user_id UNIQUE (user_id);