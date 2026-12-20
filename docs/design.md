# Umoja Community: Design Document

## 1. User Stories
1. As a visitor, I can register and log in so that I can join communities.
2. As a member, I can browse and search communities by name so that I can find ones I care about.
3. As a member, I can join and leave a community.
4. As a member, I can create a post inside a community I belong to.
5. As a member, I can comment on posts in my communities.
6. As a community owner, I can create a community and edit its details.
7. As a community owner, I can remove members or posts that break the rules.
8. As an admin, I can delete any community or suspend any user.

## 2. Roles
**Platform level**
- **Admin**: manages all users and communities.
- **Member**: a normal registered user.

**Community level**
- **Owner**: created the community; manages members and content.
- **Member**: belongs to the community; can post and comment.

## 3. Entities
**User**: id, name, email, passwordHash, role (admin | member), createdAt

**Community**: id, name, description, type (public | private), createdAt

**Membership**: id, userId, communityId, role (owner | member), joinedAt

**Post**: id, communityId, authorId, title, content, createdAt

**Comment**: id, postId, authorId, content, createdAt

## 4. API
| Method | Endpoint | Description | Success | Errors |
|--------|----------|-------------|---------|--------|
| GET | /api/communities?search= | List communities, optionally filtered by name | 200 | none |
| GET | /api/communities/:id | Get one community | 200 | 404 if not found |
| POST | /api/communities | Create a community | 201 | 400 invalid body |
| POST | /api/communities/:id/join | Join a community | 201 | 404 |
| GET | /api/communities/:id/posts | List posts in a community | 200 | 404 |
| POST | /api/communities/:id/posts | Create a post | 201 | 404 |
| POST | /api/posts/:id/comments | Comment on a post | 201 | 404 |
