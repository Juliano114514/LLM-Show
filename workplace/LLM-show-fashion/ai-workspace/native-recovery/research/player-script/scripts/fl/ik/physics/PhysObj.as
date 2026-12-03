package fl.ik.physics
{
   import fl.ik.physics.pff.PffUtils;
   import flash.display.*;
   import flash.geom.Matrix;
   import flash.geom.Point;
   import flash.geom.Rectangle;
   import flash.net.*;
   
   public class PhysObj
   {
      
      public static const kCollisionTypeRectangle:int = 0;
      
      public static const kCollisionTypeCircle:int = 1;
      
      public static const kCollisionTypeGeometry:int = 2;
      
      public static const kBUD_BuildID:int = 0;
      
      public static const kBUD_DBlend:int = 1;
      
      public static const kBUD_PoseStrength:int = 2;
      
      public static const kBUD_PoseDamping:int = 3;
      
      public static const kBUD_BodyDamping:int = 4;
      
      private var m_world:World;
      
      private var m_pffLib:Object;
      
      private var m_elt:DisplayObject;
      
      private var m_id:*;
      
      private var m_refPt:Point;
      
      private var m_collideType:int = 0;
      
      private var m_userData:Object = null;
      
      private var m_frameArray:Array = new Array();
      
      private var m_assetName:String = "";
      
      private var m_parent:PhysObj = null;
      
      private var m_childArray:Array = new Array();
      
      private var m_color:uint = 65280;
      
      private var m_strokeColor:uint = 0;
      
      private var m_alpha:Number = 1;
      
      private var m_parentRelPos:Point = new Point();
      
      private var m_parentRelAngle:Number = 0;
      
      private var m_blendPosition:Point = new Point();
      
      private var m_blendOrientation:Number = 0;
      
      private var m_parentJoint:* = null;
      
      private var m_transformPt:Point = new Point();
      
      public function PhysObj()
      {
         super();
         this.m_world = null;
         this.m_elt = null;
         this.m_pffLib = null;
      }
      
      public function getDisplayObject() : DisplayObject
      {
         return this.m_elt;
      }
      
      public function setDisplayObject(param1:DisplayObject) : void
      {
         this.m_elt = param1;
      }
      
      public function getReferencePoint() : Point
      {
         return this.m_refPt.clone();
      }
      
      public function setReferencePoint(param1:Point) : *
      {
         this.m_refPt = param1.clone();
      }
      
      public function getWorld() : World
      {
         return this.m_world;
      }
      
      internal function loadFromXML(param1:XML) : void
      {
         var geomList:XMLList = null;
         var keyframes:XMLList = null;
         var frames:XMLList = null;
         var node:XML = param1;
         try
         {
            this.setCollisionSpace(XMLUtil.getIntAttribute(node,XMLUtil.kAttrCollideSpace));
            this.setDensity(XMLUtil.getNumberAttribute(node,XMLUtil.kAttrDensity,1));
            this.setPosition(new Point(XMLUtil.getNumberAttribute(node,XMLUtil.kAttrPosX),XMLUtil.getNumberAttribute(node,XMLUtil.kAttrPosY)));
            this.setOrientation(XMLUtil.getNumberAttribute(node,XMLUtil.kAttrAngle));
            this.setLinearVelocity(new Point(XMLUtil.getNumberAttribute(node,XMLUtil.kAttrVelX),XMLUtil.getNumberAttribute(node,XMLUtil.kAttrVelY)));
            this.setAngularVelocity(XMLUtil.getNumberAttribute(node,XMLUtil.kAttrVelA));
            this.setCoefficientOfRestitution(XMLUtil.getNumberAttribute(node,XMLUtil.kAttrCOR));
            this.setCoefficientOfFriction(XMLUtil.getNumberAttribute(node,XMLUtil.kAttrCOF));
            this.setNonMoving(XMLUtil.getBoolAttribute(node,XMLUtil.kAttrFixed));
            this.setBuildID(XMLUtil.getIntAttribute(node,XMLUtil.kAttrID,-1));
            this.setDynamicBlend(XMLUtil.getNumberAttribute(node,XMLUtil.kAttrDBlend));
            this.setPoseStrength(XMLUtil.getNumberAttribute(node,XMLUtil.kAttrPoseStrength));
            this.setPoseDamping(XMLUtil.getNumberAttribute(node,XMLUtil.kAttrPoseDamping));
            this.setBodyDamping(XMLUtil.getNumberAttribute(node,XMLUtil.kAttrBodyDamping));
            this.setColor(XMLUtil.getIntAttribute(node,XMLUtil.kAttrColor,65280));
            this.setStrokeColor(XMLUtil.getIntAttribute(node,XMLUtil.kAttrStrokeColor,0));
            this.setAlpha(XMLUtil.getNumberAttribute(node,XMLUtil.kAttrAlpha,1));
            this.m_assetName = XMLUtil.getStringAttribute(node,XMLUtil.kAttrAsset);
            geomList = node.child(XMLUtil.kTagGeom);
            if(geomList != null && geomList.length() > 0)
            {
               this.loadGeometry(geomList[0]);
            }
            keyframes = node.child(XMLUtil.kTagKeyframes);
            if(keyframes != null && keyframes.length() > 0)
            {
               this.loadKeysFromXML(keyframes);
            }
            else
            {
               frames = node.child(XMLUtil.kTagFrames);
               if(frames != null && frames.length() > 0)
               {
                  this.loadFramesFromXML(frames);
               }
            }
         }
         catch(e:Error)
         {
            trace("PhysObj::createFromXML: " + e.message);
         }
      }
      
      internal function loadGeometry(param1:XML) : *
      {
      }
      
      internal function loadKeysFromXML(param1:XMLList) : void
      {
         var _loc3_:int = 0;
         var _loc4_:XML = null;
         var _loc5_:Number = NaN;
         var _loc6_:* = 0;
         var _loc7_:Number = NaN;
         var _loc8_:Number = NaN;
         var _loc9_:Number = NaN;
         var _loc10_:Number = NaN;
         var _loc11_:int = 0;
         var _loc12_:XML = null;
         var _loc13_:Number = NaN;
         var _loc14_:Number = NaN;
         var _loc15_:Number = NaN;
         var _loc16_:Number = NaN;
         var _loc17_:Number = NaN;
         var _loc18_:Number = NaN;
         var _loc19_:Number = NaN;
         var _loc20_:Number = NaN;
         var _loc21_:Point = null;
         var _loc22_:Point = null;
         var _loc23_:Number = NaN;
         var _loc24_:Number = NaN;
         var _loc25_:Number = NaN;
         var _loc26_:Number = NaN;
         var _loc27_:Number = NaN;
         var _loc28_:int = 0;
         var _loc2_:XMLList = param1.child(XMLUtil.kTagKey);
         if(_loc2_ != null)
         {
            _loc3_ = _loc2_.length();
            if(_loc3_ < 2)
            {
               return;
            }
            _loc4_ = _loc2_[0];
            _loc5_ = XMLUtil.getNumberAttribute(_loc4_,XMLUtil.kAttrTime,0);
            _loc6_ = 0;
            _loc7_ = XMLUtil.getNumberAttribute(_loc4_,XMLUtil.kAttrPosX,0);
            _loc8_ = XMLUtil.getNumberAttribute(_loc4_,XMLUtil.kAttrPosY,0);
            _loc9_ = XMLUtil.getNumberAttribute(_loc4_,XMLUtil.kAttrAngle,0);
            this.addFrame(_loc6_++,_loc7_,_loc8_,_loc9_);
            _loc10_ = this.getWorld().getFPS();
            _loc11_ = 1;
            while(_loc11_ < _loc3_)
            {
               _loc12_ = _loc2_[_loc11_];
               _loc13_ = XMLUtil.getNumberAttribute(_loc12_,XMLUtil.kAttrTime,_loc5_ + 1);
               _loc14_ = _loc13_ - _loc5_;
               _loc15_ = _loc10_ * _loc14_;
               _loc16_ = XMLUtil.getNumberAttribute(_loc12_,XMLUtil.kAttrPosX,0);
               _loc17_ = XMLUtil.getNumberAttribute(_loc12_,XMLUtil.kAttrPosY,0);
               _loc18_ = XMLUtil.getNumberAttribute(_loc12_,XMLUtil.kAttrAngle,0);
               _loc19_ = (_loc16_ - _loc7_) / _loc15_;
               _loc20_ = (_loc17_ - _loc8_) / _loc15_;
               _loc21_ = new Point(Math.cos(_loc9_),Math.sin(_loc9_));
               _loc22_ = new Point(Math.cos(_loc18_),Math.sin(_loc18_));
               _loc23_ = _loc21_.x * _loc22_.y - _loc21_.y * _loc22_.x;
               if(_loc23_ > 1)
               {
                  _loc23_ = 1;
               }
               else if(_loc23_ < -1)
               {
                  _loc23_ = -1;
               }
               _loc24_ = Math.asin(_loc23_) / _loc15_;
               _loc25_ = _loc9_ + _loc24_;
               _loc26_ = _loc7_ + _loc19_;
               _loc27_ = _loc8_ + _loc20_;
               _loc28_ = 1;
               while(_loc28_ < _loc15_)
               {
                  this.addFrame(_loc6_++,_loc26_,_loc27_,_loc25_);
                  _loc26_ += _loc19_;
                  _loc27_ += _loc20_;
                  _loc25_ += _loc24_;
                  _loc28_++;
               }
               _loc4_ = _loc12_;
               _loc5_ = _loc13_;
               _loc7_ = _loc16_;
               _loc8_ = _loc17_;
               _loc9_ = _loc18_;
               _loc11_++;
            }
         }
      }
      
      internal function loadFramesFromXML(param1:XMLList) : *
      {
         var _loc5_:XML = null;
         var _loc6_:int = 0;
         var _loc7_:Number = NaN;
         var _loc8_:Number = NaN;
         var _loc9_:Number = NaN;
         var _loc2_:XMLList = param1.child(XMLUtil.kTagFrame);
         var _loc3_:int = _loc2_.length();
         var _loc4_:int = 0;
         while(_loc4_ < _loc3_)
         {
            _loc5_ = _loc2_[_loc4_];
            _loc6_ = XMLUtil.getIntAttribute(_loc5_,XMLUtil.kAttrIndex,0);
            _loc7_ = XMLUtil.getNumberAttribute(_loc5_,XMLUtil.kAttrPosX,0);
            _loc8_ = XMLUtil.getNumberAttribute(_loc5_,XMLUtil.kAttrPosY,0);
            _loc9_ = XMLUtil.getNumberAttribute(_loc5_,XMLUtil.kAttrAngle,0);
            this.addFrame(_loc6_,_loc7_,_loc8_,_loc9_);
            _loc4_++;
         }
      }
      
      public function getAssetName() : String
      {
         return this.m_assetName;
      }
      
      public function setAssetName(param1:String) : void
      {
         this.m_assetName = param1;
      }
      
      public function childCount() : int
      {
         return this.m_childArray.length;
      }
      
      public function addChild(param1:PhysObj) : void
      {
         this.m_childArray.push(param1);
      }
      
      public function getChildAt(param1:int) : PhysObj
      {
         if(param1 < 0 || param1 >= this.m_childArray.length)
         {
            return null;
         }
         return this.m_childArray[param1];
      }
      
      public function removeChild(param1:PhysObj) : void
      {
         var _loc2_:Array = new Array();
         var _loc3_:int = int(this.m_childArray.length);
         var _loc4_:* = 0;
         while(_loc4_ < _loc3_)
         {
            if(this.m_childArray[_loc4_] != param1)
            {
               _loc2_.push(this.m_childArray[_loc4_]);
            }
            _loc4_++;
         }
         this.m_childArray = _loc2_;
      }
      
      public function removeChildAt(param1:int) : void
      {
         if(param1 < 0 || param1 >= this.m_childArray.length)
         {
            return;
         }
         var _loc2_:Array = new Array();
         var _loc3_:int = int(this.m_childArray.length);
         var _loc4_:* = 0;
         while(_loc4_ < _loc3_)
         {
            if(_loc4_ != param1)
            {
               _loc2_.push(this.m_childArray[_loc4_]);
            }
            _loc4_++;
         }
         this.m_childArray = new Array();
      }
      
      public function setParent(param1:PhysObj) : void
      {
         this.m_parent = param1;
      }
      
      public function getParent() : PhysObj
      {
         return this.m_parent;
      }
      
      public function addFrame(param1:int, param2:Number, param3:Number, param4:Number) : void
      {
         var _loc5_:Object = new Object();
         _loc5_.index = param1;
         _loc5_.angle = param4;
         _loc5_.x = param2;
         _loc5_.y = param3;
         this.m_frameArray.push(_loc5_);
      }
      
      public function offset(param1:Point) : *
      {
         var _loc2_:Number = this.getOrientation();
         var _loc3_:Matrix = new Matrix();
         _loc3_.rotate(_loc2_);
         var _loc4_:Point = this.getPosition();
         var _loc5_:Point = this.getReferencePoint();
         var _loc6_:Point = _loc3_.transformPoint(param1);
         var _loc7_:Point = this.getTransformationPoint();
         _loc4_ = _loc4_.add(_loc6_);
         _loc5_.x -= param1.x;
         _loc5_.y -= param1.y;
         _loc7_.x -= param1.x;
         _loc7_.y -= param1.y;
         this.setTransformationPoint(_loc7_);
         this.setReferencePoint(_loc5_);
         this.setPosition(_loc4_);
      }
      
      public function frameCount() : int
      {
         return this.m_frameArray.length;
      }
      
      public function getFrame(param1:int) : Object
      {
         var _loc2_:int = int(this.m_frameArray.length);
         if(param1 > _loc2_ - 1)
         {
            param1 = _loc2_ - 1;
         }
         return this.m_frameArray[param1];
      }
      
      public function gotoFrame(param1:int) : void
      {
         var _loc2_:int = int(this.m_frameArray.length);
         param1 %= _loc2_;
         var _loc3_:Object = this.m_frameArray[param1];
         this.setOrientation(_loc3_.angle);
         this.setPosition(new Point(_loc3_.x,_loc3_.y));
      }
      
      internal function create(param1:World, param2:DisplayObject, param3:Point, param4:int = 0, param5:Boolean = true) : void
      {
         this.m_world = param1;
         this.m_elt = param2;
         this.m_pffLib = param1.getPFFLib();
         this.m_collideType = param4;
         var _loc6_:Number = param2.rotation;
         var _loc7_:Number = _loc6_ * (Math.PI / 180);
         param2.rotation = 0;
         var _loc8_:Number = param2.width;
         var _loc9_:Number = param2.height;
         var _loc10_:Point = new Point(-_loc8_ / 2,-_loc9_ / 2);
         if(param5)
         {
            _loc8_ = 50;
            _loc9_ = 50;
         }
         var _loc11_:Point = new Point(param2.x,param2.y);
         var _loc12_:Rectangle = param2.getBounds(param2.parent);
         if(param4 == kCollisionTypeCircle)
         {
            this.m_id = this.m_pffLib.createCircleBody(param1.getID(),0.5 * _loc8_,_loc11_.x,_loc11_.y);
         }
         else
         {
            if(param4 != kCollisionTypeRectangle)
            {
               trace("invalid collision type: " + param4);
            }
            this.m_id = this.m_pffLib.createBoxBody(param1.getID(),_loc8_,_loc9_,_loc11_.x,_loc11_.y,0);
         }
         var _loc13_:Point = this.getPosition();
         var _loc14_:Point = _loc10_.add(_loc13_);
         var _loc15_:Point = new Point(_loc14_.x - _loc12_.left,_loc14_.y - _loc12_.top);
         var _loc16_:Matrix = new Matrix();
         _loc16_.rotate(_loc7_);
         param3 = param3.add(_loc15_);
         var _loc17_:Point = _loc16_.transformPoint(_loc15_);
         _loc13_ = _loc13_.subtract(_loc17_);
         this.setReferencePoint(_loc15_);
         this.setTransformationPoint(param3);
         this.setPosition(_loc13_);
         this.setOrientation(_loc7_);
         param2.rotation = _loc6_;
         this.m_assetName = param2.name;
         this.updateElement();
      }
      
      internal function createFromScratch(param1:World, param2:Number, param3:Number, param4:Point, param5:Number, param6:int = 0) : *
      {
         this.m_world = param1;
         this.m_elt = null;
         this.m_pffLib = param1.getPFFLib();
         this.m_collideType = param6;
         var _loc7_:Number = 0;
         if(param6 == kCollisionTypeCircle)
         {
            this.m_id = this.m_pffLib.createCircleBody(param1.getID(),0.5 * param2,param4.x,param4.y);
         }
         else
         {
            if(param6 != kCollisionTypeRectangle)
            {
               trace("invalid collision type: " + param6);
            }
            this.m_id = this.m_pffLib.createBoxBody(param1.getID(),param2,param3,param4.x,param4.y,param5);
         }
         this.m_refPt = new Point(0,0);
         this.m_assetName = null;
      }
      
      public function getCollideType() : int
      {
         return this.m_collideType;
      }
      
      public function setCollideType(param1:int) : void
      {
         this.m_collideType = param1;
      }
      
      public function getCenterOfMass() : Point
      {
         var _loc1_:Array = this.m_pffLib.getBodyMassCenter(this.m_id);
         return new Point(_loc1_[0],_loc1_[1]);
      }
      
      public function getMomentOfInertia() : Number
      {
         return Number(this.m_pffLib.getBodyMomentOfInertia(this.m_id));
      }
      
      public function getAppliedTorque() : Number
      {
         return this.m_pffLib.getBodyAppliedTorque(this.m_id);
      }
      
      public function setAppliedTorque(param1:Number) : void
      {
         this.m_pffLib.setBodyAppliedTorque(this.m_id,param1);
      }
      
      public function getAppliedForce() : Array
      {
         return this.m_pffLib.getBodyAppliedForce(this.m_id);
      }
      
      public function setAppliedForce(param1:Point) : void
      {
         this.m_pffLib.setBodyAppliedForce(this.m_id,param1.x,param1.y);
      }
      
      public function enableCollisionCallback(param1:Boolean) : void
      {
         this.m_pffLib.enableCollisionCallback(this.m_id,param1);
      }
      
      public function updateFromElement() : void
      {
         var _loc1_:DisplayObject = this.m_elt;
         if(_loc1_ == null)
         {
            return;
         }
         var _loc2_:Number = _loc1_.rotation;
         var _loc3_:Number = _loc2_ * (Math.PI / 180);
         _loc1_.rotation = 0;
         var _loc4_:Number = _loc1_.width;
         var _loc5_:Number = _loc1_.height;
         var _loc6_:Point = new Point(_loc1_.x,_loc1_.y);
         var _loc7_:Rectangle = _loc1_.getBounds(_loc1_.parent);
         this.m_pffLib.setBodyPosition(this.m_id,_loc6_.x,_loc6_.y);
         this.m_pffLib.setBodyOrientation(this.m_id,0);
         var _loc8_:Point = this.getPosition();
         var _loc9_:Matrix = new Matrix();
         _loc9_.rotate(_loc3_);
         var _loc10_:Point = _loc9_.transformPoint(this.m_refPt);
         _loc8_.x -= _loc10_.x;
         _loc8_.y -= _loc10_.y;
         this.setPosition(_loc8_);
         this.setOrientation(_loc3_);
         _loc1_.rotation = _loc2_;
      }
      
      public function updateElement(param1:Boolean = false) : void
      {
         var _loc6_:PhysSprite = null;
         var _loc2_:Point = param1 ? this.getBlendPosition() : this.getPosition();
         var _loc3_:Number = param1 ? this.getBlendOrientation() : this.getOrientation();
         var _loc4_:Matrix = new Matrix();
         _loc4_.rotate(_loc3_);
         var _loc5_:Point = _loc4_.transformPoint(this.m_refPt);
         if(this.m_elt != null)
         {
            this.m_elt.x = _loc2_.x + _loc5_.x;
            this.m_elt.y = _loc2_.y + _loc5_.y;
            this.m_elt.rotation = _loc3_ * 180 / Math.PI;
            if(this.m_elt is PhysSprite)
            {
               _loc6_ = PhysSprite(this.m_elt);
               _loc6_.draw();
            }
         }
      }
      
      public function getID() : *
      {
         return this.m_id;
      }
      
      public function setColor(param1:uint) : void
      {
         this.m_color = param1;
      }
      
      public function setStrokeColor(param1:uint) : void
      {
         this.m_strokeColor = param1;
      }
      
      public function getColor() : uint
      {
         return this.m_color;
      }
      
      public function setAlpha(param1:Number) : void
      {
         this.m_alpha = param1;
      }
      
      public function getAlpha() : Number
      {
         return this.m_alpha;
      }
      
      public function getMass() : Number
      {
         return this.m_pffLib.getBodyMass(this.m_id);
      }
      
      public function isNonMoving() : Boolean
      {
         return this.m_pffLib.bodyIsNonMoving(this.m_id) ? true : false;
      }
      
      public function setNonMoving(param1:Boolean) : void
      {
         this.m_pffLib.setBodyNonMoving(this.m_id,param1);
      }
      
      public function getPosition() : Point
      {
         var _loc1_:Array = this.m_pffLib.getBodyPosition(this.m_id);
         return new Point(_loc1_[0],_loc1_[1]);
      }
      
      public function getArea() : Number
      {
         return this.m_pffLib.getBodyArea(this.m_id);
      }
      
      public function setPosition(param1:Point) : void
      {
         this.m_pffLib.setBodyPosition(this.m_id,param1.x,param1.y);
      }
      
      public function getOrientation() : Number
      {
         return this.m_pffLib.getBodyOrientation(this.m_id);
      }
      
      public function setOrientation(param1:Number) : void
      {
         this.m_pffLib.setBodyOrientation(this.m_id,param1);
      }
      
      public function getLinearVelocity() : Point
      {
         var _loc1_:Array = this.m_pffLib.getBodyLinearVelocity(this.m_id);
         return new Point(_loc1_[0],_loc1_[1]);
      }
      
      public function setLinearVelocity(param1:Point) : void
      {
         this.m_pffLib.setBodyLinearVelocity(this.m_id,param1.x,param1.y);
      }
      
      public function getAngularVelocity() : Number
      {
         return this.m_pffLib.getBodyAngularVelocity(this.m_id);
      }
      
      public function setAngularVelocity(param1:Number) : void
      {
         this.m_pffLib.setBodyAngularVelocity(this.m_id,param1);
      }
      
      public function getDensity() : Number
      {
         return this.m_pffLib.getBodyDensity(this.m_id);
      }
      
      public function setDensity(param1:Number) : void
      {
         this.m_pffLib.setBodyDensity(this.m_id,param1);
      }
      
      public function getMatrix() : Matrix
      {
         var _loc1_:Matrix = new Matrix();
         var _loc2_:Number = this.getOrientation();
         _loc1_.rotate(_loc2_);
         var _loc3_:Point = this.getPosition();
         _loc1_.translate(_loc3_.x,_loc3_.y);
         return _loc1_;
      }
      
      public function getInvMatrix() : Matrix
      {
         var _loc1_:Matrix = new Matrix();
         var _loc2_:Point = this.getPosition();
         _loc1_.translate(-_loc2_.x,-_loc2_.y);
         var _loc3_:Number = this.getOrientation();
         _loc1_.rotate(-_loc3_);
         return _loc1_;
      }
      
      public function objToWorld(param1:Point) : Point
      {
         var _loc2_:Matrix = this.getMatrix();
         return _loc2_.transformPoint(param1);
      }
      
      public function worldToObj(param1:Point) : Point
      {
         var _loc2_:Matrix = this.getInvMatrix();
         return _loc2_.transformPoint(param1);
      }
      
      public function objToParent(param1:Point) : Point
      {
         var _loc2_:Matrix = this.getMatrix();
         var _loc3_:Point = _loc2_.transformPoint(param1);
         var _loc4_:Point = _loc3_.clone();
         if(this.getParent() != null)
         {
            _loc4_ = this.getParent().getInvMatrix().transformPoint(_loc3_);
         }
         return _loc4_;
      }
      
      public function parentToObj(param1:Point) : Point
      {
         var _loc2_:Point = param1.clone();
         if(this.getParent() != null)
         {
            _loc2_ = this.getParent().getMatrix().transformPoint(param1);
         }
         return this.getInvMatrix().transformPoint(_loc2_);
      }
      
      public function getObjBounds() : Rectangle
      {
         var _loc1_:Array = this.m_pffLib.getBodyBounds(this.m_id);
         return new Rectangle(_loc1_[0],_loc1_[1],_loc1_[2] - _loc1_[0],_loc1_[3] - _loc1_[1]);
      }
      
      public function getWorldBounds() : Rectangle
      {
         var _loc1_:Array = this.m_pffLib.getBodyWorldBounds(this.m_id);
         return new Rectangle(_loc1_[0],_loc1_[1],_loc1_[2] - _loc1_[0],_loc1_[3] - _loc1_[1]);
      }
      
      public function getCoefficientOfRestitution() : Number
      {
         return this.m_pffLib.getBodyCoefficientOfRestitution(this.m_id);
      }
      
      public function setCoefficientOfRestitution(param1:Number) : void
      {
         this.m_pffLib.setBodyCoefficientOfRestitution(this.m_id,param1);
      }
      
      public function getCoefficientOfFriction() : Number
      {
         return this.m_pffLib.getBodyCoefficientOfFriction(this.m_id);
      }
      
      public function setCoefficientOfFriction(param1:Number) : void
      {
         this.m_pffLib.setBodyCoefficientOfFriction(this.m_id,param1);
      }
      
      public function getCollisionSpace() : int
      {
         return this.m_pffLib.getBodyCollisionSpace(this.m_id);
      }
      
      public function setCollisionSpace(param1:int) : void
      {
         this.m_pffLib.setBodyCollisionSpace(this.m_id,param1);
      }
      
      public function setUserData(param1:Object) : void
      {
         this.m_userData = param1;
      }
      
      public function getUserData() : Object
      {
         return this.m_userData;
      }
      
      public function getBuildID() : int
      {
         var _loc1_:int = -1;
         var _loc2_:Object = this.getUserData();
         if(_loc2_ != null)
         {
            if(_loc2_[kBUD_BuildID] != null)
            {
               _loc1_ = int(_loc2_[kBUD_BuildID]);
            }
         }
         return _loc1_;
      }
      
      public function setBuildID(param1:int) : void
      {
         var _loc2_:Object = this.getUserData();
         if(_loc2_ == null)
         {
            _loc2_ = new Object();
         }
         _loc2_[kBUD_BuildID] = param1;
         this.setUserData(_loc2_);
      }
      
      public function getDynamicBlend() : Number
      {
         var _loc1_:Number = 0;
         var _loc2_:Object = this.getUserData();
         if(_loc2_ != null)
         {
            if(_loc2_[kBUD_DBlend] != null)
            {
               _loc1_ = Number(_loc2_[kBUD_DBlend]);
            }
         }
         return _loc1_;
      }
      
      public function setDynamicBlend(param1:Number) : void
      {
         var _loc2_:Object = this.getUserData();
         if(_loc2_ == null)
         {
            _loc2_ = new Object();
         }
         _loc2_[kBUD_DBlend] = param1;
         this.setUserData(_loc2_);
      }
      
      public function getPoseStrength() : Number
      {
         var _loc1_:Number = 0;
         var _loc2_:Object = this.getUserData();
         if(_loc2_ != null)
         {
            if(_loc2_[kBUD_PoseStrength] != null)
            {
               _loc1_ = Number(_loc2_[kBUD_PoseStrength]);
            }
         }
         return _loc1_;
      }
      
      public function setPoseStrength(param1:Number) : void
      {
         var _loc2_:Object = this.getUserData();
         if(_loc2_ == null)
         {
            _loc2_ = new Object();
         }
         _loc2_[kBUD_PoseStrength] = param1;
         this.setUserData(_loc2_);
      }
      
      public function getPoseDamping() : Number
      {
         var _loc1_:Number = 0;
         var _loc2_:Object = this.getUserData();
         if(_loc2_ != null)
         {
            if(_loc2_[kBUD_PoseDamping] != null)
            {
               _loc1_ = Number(_loc2_[kBUD_PoseDamping]);
            }
         }
         return _loc1_;
      }
      
      public function setPoseDamping(param1:Number) : void
      {
         var _loc2_:Object = this.getUserData();
         if(_loc2_ == null)
         {
            _loc2_ = new Object();
         }
         _loc2_[kBUD_PoseDamping] = param1;
         this.setUserData(_loc2_);
      }
      
      public function getBodyDamping() : Number
      {
         return this.m_pffLib.getBodyDamping(this.m_id);
      }
      
      public function setBodyDamping(param1:Number) : void
      {
         this.m_pffLib.setBodyDamping(this.m_id,param1);
      }
      
      public function getJointCount() : int
      {
         return this.m_pffLib.getBodyJointCount(this.m_id);
      }
      
      public function getJoint(param1:int) : Joint
      {
         var _loc2_:* = this.m_pffLib.getBodyJoint(this.m_id,param1);
         return this.getWorld().getJointFromID(_loc2_);
      }
      
      public function setPositionFromParentRelative() : *
      {
         var _loc1_:Point = this.getTransformationPoint();
         var _loc2_:PhysObj = this.getParent();
         var _loc3_:Point = _loc2_.getTransformationPoint();
         var _loc4_:Matrix = new Matrix();
         _loc4_.rotate(this.getOrientation());
         _loc4_.translate(this.getPosition().x,this.getPosition().y);
         var _loc5_:Matrix = new Matrix();
         _loc5_.rotate(_loc2_.getOrientation());
         _loc5_.translate(_loc2_.getPosition().x,_loc2_.getPosition().y);
         var _loc6_:Point = _loc4_.transformPoint(_loc1_);
         var _loc7_:Point = _loc5_.transformPoint(_loc3_);
         var _loc8_:Point = _loc6_.subtract(_loc7_);
         var _loc9_:Number = PffUtils.vectorAngle(_loc8_,new Point(1,0));
         if(_loc8_.y < 0)
         {
            _loc9_ = -_loc9_;
         }
         this.setPosition(_loc6_);
      }
      
      public function getParentRelativePosition() : Point
      {
         return this.m_parentRelPos.clone();
      }
      
      public function setParentRelativePosition(param1:Point) : void
      {
         this.m_parentRelPos = param1.clone();
      }
      
      public function getParentRelativeOrientation() : Number
      {
         return this.m_parentRelAngle;
      }
      
      public function setParentRelativeOrientation(param1:Number) : void
      {
         this.m_parentRelAngle = param1;
      }
      
      public function getBlendPosition() : Point
      {
         return this.m_blendPosition.clone();
      }
      
      public function setBlendPosition(param1:Point) : void
      {
         this.m_blendPosition = param1.clone();
      }
      
      public function getBlendOrientation() : Number
      {
         return this.m_blendOrientation;
      }
      
      public function setBlendOrientation(param1:Number) : void
      {
         this.m_blendOrientation = param1;
      }
      
      public function getParentJoint() : Joint
      {
         return this.m_parentJoint;
      }
      
      public function setParentJoint(param1:Joint) : void
      {
         this.m_parentJoint = param1;
      }
      
      public function getBlendMatrix() : Matrix
      {
         var _loc1_:Matrix = new Matrix();
         _loc1_.rotate(this.getBlendOrientation());
         _loc1_.translate(this.getBlendPosition().x,this.getBlendPosition().y);
         return _loc1_;
      }
      
      public function computeParentRelativeOrientation() : Number
      {
         var _loc1_:Point = this.getPosition();
         var _loc2_:Number = this.getOrientation();
         var _loc3_:Number = 0;
         var _loc4_:Point = new Point();
         var _loc5_:Matrix = new Matrix();
         var _loc6_:PhysObj = this.getParent();
         if(_loc6_ != null)
         {
            _loc3_ = _loc6_.getOrientation();
            _loc4_ = _loc6_.getPosition();
            _loc5_ = _loc6_.getInvMatrix();
         }
         return _loc3_ != 0 ? PffUtils.getShortestSignedAngle(_loc3_,_loc2_) : _loc2_;
      }
      
      public function getDisplayPhysObj() : PhysObj
      {
         var _loc5_:PhysObj = null;
         if(this.m_elt != null)
         {
            return this;
         }
         var _loc1_:int = this.childCount();
         var _loc2_:int = 0;
         var _loc3_:PhysObj = null;
         var _loc4_:int = 0;
         while(_loc4_ < _loc1_)
         {
            _loc5_ = this.getChildAt(_loc4_);
            if(_loc5_.getDisplayObject() != null)
            {
               _loc2_++;
               _loc3_ = _loc5_;
            }
            _loc4_++;
         }
         return _loc3_;
      }
      
      public function saveParentRelativePosition(param1:Boolean = true) : void
      {
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:PhysObj = null;
         var _loc2_:Point = this.getPosition();
         var _loc3_:Point = new Point();
         var _loc4_:Matrix = new Matrix();
         var _loc5_:PhysObj = this.getParent();
         if(_loc5_ != null)
         {
            _loc3_ = _loc5_.getPosition();
            _loc4_ = _loc5_.getInvMatrix();
         }
         var _loc6_:Number = this.computeParentRelativeOrientation();
         var _loc7_:Point = _loc4_.transformPoint(_loc2_);
         this.setParentRelativePosition(_loc7_);
         this.setParentRelativeOrientation(_loc6_);
         if(param1)
         {
            _loc8_ = this.childCount();
            _loc9_ = 0;
            while(_loc9_ < _loc8_)
            {
               _loc10_ = this.getChildAt(_loc9_);
               _loc10_.saveParentRelativePosition(true);
               _loc9_++;
            }
         }
      }
      
      public function getTransformationPoint() : Point
      {
         return this.m_transformPt.clone();
      }
      
      public function setTransformationPoint(param1:Point) : void
      {
         this.m_transformPt = param1;
      }
      
      public function applyDynamicBlend(param1:Boolean = true) : *
      {
         var _loc14_:Number = NaN;
         var _loc15_:Point = null;
         var _loc16_:Matrix = null;
         var _loc17_:Matrix = null;
         var _loc18_:Point = null;
         var _loc19_:Point = null;
         var _loc20_:Matrix = null;
         var _loc21_:int = 0;
         var _loc22_:int = 0;
         var _loc23_:PhysObj = null;
         var _loc2_:Point = this.getPosition();
         var _loc3_:Number = this.getOrientation();
         var _loc4_:Number = this.getDynamicBlend();
         var _loc5_:World = this.getWorld();
         var _loc6_:Number = 0;
         var _loc7_:PhysObj = this.getParent();
         if(_loc7_ != null)
         {
            _loc6_ = _loc7_.getOrientation();
         }
         var _loc8_:Number = _loc6_ != 0 ? PffUtils.getShortestSignedAngle(_loc6_,_loc3_) : _loc3_;
         var _loc9_:Number = this.getParentRelativeOrientation();
         var _loc10_:Number;
         var _loc11_:Number = _loc10_ = PffUtils.interpolateShortestAngle(_loc9_,_loc8_,_loc4_);
         if(_loc7_ != null)
         {
            _loc14_ = _loc7_.getBlendOrientation();
            _loc11_ += _loc14_;
         }
         var _loc12_:Point = _loc2_.clone();
         var _loc13_:Point = this.getParentRelativePosition();
         if(_loc7_ != null)
         {
            _loc15_ = _loc7_.getPosition();
            _loc16_ = PffUtils.getMatFromAngleAndPos(_loc3_,_loc2_);
            _loc17_ = PffUtils.getInvMatFromAngleAndPos(_loc6_,_loc15_);
            _loc18_ = _loc2_.clone();
            _loc19_ = _loc17_.transformPoint(_loc18_);
            _loc20_ = _loc7_.getBlendMatrix();
            _loc12_ = _loc13_.add(PffUtils.scaleVec(_loc19_.subtract(_loc13_),_loc4_));
            _loc12_ = _loc20_.transformPoint(_loc12_);
         }
         this.setBlendOrientation(_loc11_);
         this.setBlendPosition(_loc12_);
         if(param1)
         {
            _loc21_ = this.childCount();
            _loc22_ = 0;
            while(_loc22_ < _loc21_)
            {
               _loc23_ = this.getChildAt(_loc22_);
               _loc23_.applyDynamicBlend(true);
               _loc22_++;
            }
         }
      }
      
      public function drawCircle(param1:Number, param2:GraphicsPath) : *
      {
         var _loc12_:Point = null;
         var _loc3_:Number = 0.25 * Math.PI;
         var _loc4_:Number = 0.5 * _loc3_;
         var _loc5_:Number = Math.cos(_loc4_);
         var _loc6_:Number = Math.sin(_loc4_);
         var _loc7_:Number = _loc6_ / _loc5_;
         var _loc8_:Number = _loc5_ + _loc6_ * _loc7_;
         var _loc9_:Matrix = new Matrix();
         _loc9_.rotate(_loc4_);
         var _loc10_:Point = new Point(1,0);
         param2.moveTo(param1,0);
         var _loc11_:int = 0;
         while(_loc11_ < 8)
         {
            _loc10_ = _loc9_.transformPoint(_loc10_);
            _loc12_ = new Point(_loc10_.x * _loc8_,_loc10_.y * _loc8_);
            _loc10_ = _loc9_.transformPoint(_loc10_);
            param2.curveTo(_loc12_.x * param1,_loc12_.y * param1,_loc10_.x * param1,_loc10_.y * param1);
            _loc11_++;
         }
         param2.moveTo(0,param1);
         param2.lineTo(0,-param1);
         param2.moveTo(param1,0);
         param2.lineTo(-param1,0);
      }
      
      public function draw(param1:Vector.<IGraphicsData>) : void
      {
         var _loc2_:GraphicsPath = new GraphicsPath();
         _loc2_.winding = GraphicsPathWinding.NON_ZERO;
         var _loc3_:GraphicsSolidFill = new GraphicsSolidFill();
         _loc3_.alpha = this.m_alpha;
         _loc3_.color = this.m_color;
         var _loc4_:GraphicsStroke = new GraphicsStroke(0,false,"normal","none","round",3,new GraphicsSolidFill(this.m_strokeColor,this.m_alpha));
         param1.push(_loc3_);
         param1.push(_loc4_);
         param1.push(_loc2_);
         var _loc5_:Rectangle = this.getObjBounds();
         var _loc6_:Point = _loc5_.topLeft;
         var _loc7_:Point = _loc5_.bottomRight;
         switch(this.getCollideType())
         {
            case kCollisionTypeRectangle:
               _loc2_.moveTo(_loc6_.x,_loc6_.y);
               _loc2_.lineTo(_loc6_.x,_loc7_.y);
               _loc2_.lineTo(_loc7_.x,_loc7_.y);
               _loc2_.lineTo(_loc7_.x,_loc6_.y);
               _loc2_.lineTo(_loc6_.x,_loc6_.y);
               break;
            case kCollisionTypeCircle:
               this.drawCircle(0.5 * _loc5_.width,_loc2_);
               break;
            default:
               trace("*** INVALID COLLIDE TYPE IN PhysObj::draw ***");
         }
      }
   }
}

